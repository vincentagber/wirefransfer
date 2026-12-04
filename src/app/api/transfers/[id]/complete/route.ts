import {
  CompleteMultipartUploadCommand,
  DeleteObjectCommand,
  HeadObjectCommand,
} from '@aws-sdk/client-s3';
import { NextResponse } from 'next/server';
import { calculateExpiryDate, formatExpiryLabel } from '@/lib/formatters';
import { canManageUpload } from '@/lib/r2-upload-auth';
import { getR2Bucket, getR2Client, R2_PART_SIZE_BYTES } from '@/lib/r2';
import { getStoredTransfer } from '@/lib/r2-transfer-store';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';

export const runtime = 'nodejs';

interface CompletedPartInput {
  partNumber: number;
  etag: string;
}

interface CompletedFileInput {
  id: string;
  parts: CompletedPartInput[];
}

interface RouteContext {
  params: { id: string };
}

function parseCompletedFiles(value: unknown): CompletedFileInput[] | null {
  if (!Array.isArray(value)) return null;
  const files: CompletedFileInput[] = [];

  for (const entry of value) {
    if (
      typeof entry !== 'object' ||
      entry === null ||
      !('id' in entry) ||
      typeof entry.id !== 'string' ||
      !('parts' in entry) ||
      !Array.isArray(entry.parts)
    ) {
      return null;
    }

    const parts: CompletedPartInput[] = [];
    for (const part of entry.parts) {
      if (
        typeof part !== 'object' ||
        part === null ||
        !('partNumber' in part) ||
        typeof part.partNumber !== 'number' ||
        !Number.isInteger(part.partNumber) ||
        part.partNumber < 1 ||
        !('etag' in part) ||
        typeof part.etag !== 'string' ||
        part.etag.length === 0 ||
        part.etag.length > 256
      ) {
        return null;
      }
      parts.push({ partNumber: part.partNumber, etag: part.etag });
    }
    files.push({ id: entry.id, parts });
  }

  return files;
}

export async function POST(request: Request, { params }: RouteContext) {
  try {
    const stored = await getStoredTransfer(params.id);
    if (!stored) {
      return NextResponse.json({ error: 'Transfer not found.' }, { status: 404 });
    }
    if (!(await canManageUpload(stored.transfer, request))) {
      return NextResponse.json({ error: 'You cannot complete this transfer.' }, { status: 401 });
    }
    if (stored.transfer.status !== 'uploading') {
      return NextResponse.json({ error: 'This transfer is no longer accepting uploads.' }, { status: 409 });
    }

    const body: unknown = await request.json();
    const files = typeof body === 'object' && body !== null && 'files' in body
      ? parseCompletedFiles(body.files)
      : null;
    if (!files) {
      return NextResponse.json({ error: 'Invalid completion request.' }, { status: 400 });
    }

    const multipartFiles = stored.files.filter((file) => file.size > 0);
    if (
      files.length !== multipartFiles.length ||
      multipartFiles.some((file) => !files.some((input) => input.id === file.id))
    ) {
      return NextResponse.json({ error: 'One or more file uploads are incomplete.' }, { status: 400 });
    }

    const bucket = getR2Bucket();
    const s3 = getR2Client();
    const supabase = createSupabaseAdminClient();
    for (const file of multipartFiles.filter((candidate) => candidate.status === 'uploading')) {
      const input = files.find((candidate) => candidate.id === file.id);
      if (!input || !file.multipart_upload_id) {
        return NextResponse.json({ error: 'File upload was not found.' }, { status: 404 });
      }

      const expectedPartCount = Math.ceil(file.size / R2_PART_SIZE_BYTES);
      const partNumbers = new Set(input.parts.map((part) => part.partNumber));
      if (
        input.parts.length !== expectedPartCount ||
        partNumbers.size !== expectedPartCount ||
        input.parts.some((part, index) => part.partNumber !== index + 1)
      ) {
        return NextResponse.json({ error: 'One or more file parts are missing.' }, { status: 400 });
      }

      await s3.send(
        new CompleteMultipartUploadCommand({
          Bucket: bucket,
          Key: file.object_key,
          UploadId: file.multipart_upload_id,
          MultipartUpload: {
            Parts: input.parts.map((part) => ({
              PartNumber: part.partNumber,
              ETag: part.etag,
            })),
          },
        })
      );

      const { ContentLength } = await s3.send(
        new HeadObjectCommand({ Bucket: bucket, Key: file.object_key })
      );
      if (ContentLength !== file.size) {
        await s3.send(new DeleteObjectCommand({ Bucket: bucket, Key: file.object_key }));
        const { error: transferError } = await supabase
          .from('transfers')
          .update({ status: 'expired' })
          .eq('id', params.id);
        if (transferError) throw transferError;
        return NextResponse.json(
          { error: 'Uploaded file size does not match the selected file.' },
          { status: 400 }
        );
      }

      const { error } = await supabase
        .from('transfer_files')
        .update({ status: 'complete', multipart_upload_id: null })
        .eq('id', file.id);
      if (error) throw error;
    }

    const { data: fileStatuses, error: fileStatusError } = await supabase
      .from('transfer_files')
      .select('status')
      .eq('transfer_id', params.id);
    if (fileStatusError) throw fileStatusError;
    if (!fileStatuses?.every((file) => file.status === 'complete')) {
      return NextResponse.json({ error: 'One or more file uploads are incomplete.' }, { status: 409 });
    }

    const expiresAt = calculateExpiryDate(stored.transfer.expires_in).toISOString();
    const { error: transferError } = await supabase
      .from('transfers')
      .update({ status: 'complete', expires_at: expiresAt })
      .eq('id', params.id)
      .eq('status', 'uploading');
    if (transferError) throw transferError;

    return NextResponse.json({
      id: stored.transfer.id,
      fileCount: stored.transfer.file_count,
      totalSize: stored.transfer.total_size,
      expiresIn: formatExpiryLabel(stored.transfer.expires_in),
      expiresAt,
      hasPassword: Boolean(stored.transfer.password_hash),
    });
  } catch (error) {
    console.error('Unable to complete transfer upload:', error);
    return NextResponse.json({ error: 'Could not complete this transfer.' }, { status: 500 });
  }
}
