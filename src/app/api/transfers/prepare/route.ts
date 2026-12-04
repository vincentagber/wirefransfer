import {
  AbortMultipartUploadCommand,
  CreateMultipartUploadCommand,
  DeleteObjectCommand,
  PutObjectCommand,
} from '@aws-sdk/client-s3';
import { NextResponse } from 'next/server';
import { calculateExpiryDate } from '@/lib/formatters';
import { validateTransferFiles } from '@/lib/file-utils';
import { getPlanForUser } from '@/lib/billing';
import { createUploadToken, createTransferFileId, createTransferId, getR2Bucket, getR2Client, hashUploadToken, isR2Configured, R2_MAX_PARTS, R2_PART_SIZE_BYTES } from '@/lib/r2';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';
import { getAuthenticatedUser } from '@/lib/supabase/server';
import { hashPassword } from '@/lib/crypto';
import type { ExpiryOption } from '@/lib/types';

export const runtime = 'nodejs';

const EXPIRY_OPTIONS: ExpiryOption[] = ['1-day', '3-days', '1-week', '2-weeks', '1-month'];

interface UploadFileInput {
  name: string;
  size: number;
  type: string;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function parseUploadFiles(value: unknown): UploadFileInput[] | null {
  if (!Array.isArray(value) || value.length === 0) return null;
  const files: UploadFileInput[] = [];

  for (const entry of value) {
    if (
      !isRecord(entry) ||
      typeof entry.name !== 'string' ||
      entry.name.trim().length === 0 ||
      entry.name.length > 255 ||
      typeof entry.size !== 'number' ||
      !Number.isSafeInteger(entry.size) ||
      entry.size < 0 ||
      (typeof entry.type !== 'string' && entry.type !== undefined)
    ) {
      return null;
    }

    const type =
      typeof entry.type === 'string' ? entry.type.slice(0, 255) : 'application/octet-stream';
    files.push({
      name: entry.name,
      size: entry.size,
      type: /[\u0000-\u001F\u007F]/.test(type) ? 'application/octet-stream' : type,
    });
  }

  return files;
}

export async function POST(request: Request) {
  try {
    if (!isR2Configured()) {
      return NextResponse.json({ error: 'Large-file storage is not configured.' }, { status: 503 });
    }

    const body: unknown = await request.json();
    if (!isRecord(body)) {
      return NextResponse.json({ error: 'Invalid upload request.' }, { status: 400 });
    }

    const files = parseUploadFiles(body.files);
    if (!files) {
      return NextResponse.json({ error: 'Please provide valid file details.' }, { status: 400 });
    }

    const expiresIn = body.expiresIn;
    if (typeof expiresIn !== 'string' || !EXPIRY_OPTIONS.includes(expiresIn as ExpiryOption)) {
      return NextResponse.json({ error: 'Choose a valid transfer expiration.' }, { status: 400 });
    }
    const expiryOption = expiresIn as ExpiryOption;

    const password =
      typeof body.password === 'string' && body.password.trim().length > 0
        ? body.password.trim()
        : null;
    if (password && password.length > 128) {
      return NextResponse.json({ error: 'Transfer passwords must be 128 characters or fewer.' }, { status: 400 });
    }

    const user = await getAuthenticatedUser();
    const plan = await getPlanForUser(user?.id ?? null);
    const validation = validateTransferFiles(files, plan);
    if (!validation.valid) {
      return NextResponse.json({ error: validation.error }, { status: 400 });
    }

    if (
      plan === 'free' &&
      (expiryOption === '2-weeks' || expiryOption === '1-month')
    ) {
      return NextResponse.json({ error: 'Longer transfer expiration requires Pro.' }, { status: 403 });
    }

    if (files.some((file) => Math.ceil(file.size / R2_PART_SIZE_BYTES) > R2_MAX_PARTS)) {
      return NextResponse.json({ error: 'A file is too large to upload.' }, { status: 400 });
    }

    const id = createTransferId();
    const expiresAt = calculateExpiryDate(expiryOption).toISOString();
    const uploadToken = createUploadToken();
    const uploadTokenHash = hashUploadToken(uploadToken);
    const passwordHash = password ? await hashPassword(password) : null;
    const totalSize = files.reduce((total, file) => total + file.size, 0);
    const supabase = createSupabaseAdminClient();
    const { error: transferError } = await supabase.from('transfers').insert({
      id,
      owner_id: user?.id ?? null,
      upload_token_hash: uploadTokenHash,
      status: 'uploading',
      expires_in: expiryOption,
      expires_at: expiresAt,
      total_size: totalSize,
      file_count: files.length,
      password_hash: passwordHash,
    });
    if (transferError) throw transferError;

    const bucket = getR2Bucket();
    const s3 = getR2Client();
    const uploadFiles = [];
    for (const file of files) {
      const fileId = createTransferFileId();
      const objectKey = `${id}/${fileId}`;

      if (file.size === 0) {
        await s3.send(
          new PutObjectCommand({
            Bucket: bucket,
            Key: objectKey,
            Body: new Uint8Array(),
            ContentType: file.type,
          })
        );
        const { error } = await supabase.from('transfer_files').insert({
          id: fileId,
          transfer_id: id,
          object_key: objectKey,
          multipart_upload_id: null,
          name: file.name,
          size: file.size,
          content_type: file.type,
          status: 'complete',
        });
        if (error) {
          await s3.send(new DeleteObjectCommand({ Bucket: bucket, Key: objectKey }));
          throw error;
        }
        uploadFiles.push({
          id: fileId,
          name: file.name,
          size: file.size,
          type: file.type,
          partCount: 0,
        });
        continue;
      }

      const multipart = await s3.send(
        new CreateMultipartUploadCommand({
          Bucket: bucket,
          Key: objectKey,
          ContentType: file.type,
        })
      );
      if (!multipart.UploadId) throw new Error('R2 did not return a multipart upload ID.');

      const { error } = await supabase.from('transfer_files').insert({
        id: fileId,
        transfer_id: id,
        object_key: objectKey,
        multipart_upload_id: multipart.UploadId,
        name: file.name,
        size: file.size,
        content_type: file.type,
        status: 'uploading',
      });
      if (error) {
        await s3.send(
          new AbortMultipartUploadCommand({
            Bucket: bucket,
            Key: objectKey,
            UploadId: multipart.UploadId,
          })
        );
        throw error;
      }

      uploadFiles.push({
        id: fileId,
        name: file.name,
        size: file.size,
        type: file.type,
        partCount: Math.ceil(file.size / R2_PART_SIZE_BYTES),
      });
    }

    return NextResponse.json({
      id,
      files: uploadFiles,
      partSizeBytes: R2_PART_SIZE_BYTES,
      uploadToken,
    });
  } catch (error) {
    console.error('Unable to prepare transfer upload:', error);
    return NextResponse.json(
      { error: 'Could not prepare this transfer. Please try again.' },
      { status: 500 }
    );
  }
}
