import { UploadPartCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { NextResponse } from 'next/server';
import { canManageUpload } from '@/lib/r2-upload-auth';
import { getR2Bucket, getR2Client, R2_MAX_PARTS, R2_PART_SIZE_BYTES } from '@/lib/r2';
import { getStoredTransfer } from '@/lib/r2-transfer-store';

export const runtime = 'nodejs';

interface RouteContext {
  params: { id: string; fileId: string };
}

export async function POST(request: Request, { params }: RouteContext) {
  try {
    const stored = await getStoredTransfer(params.id);
    if (!stored) {
      return NextResponse.json({ error: 'Transfer not found.' }, { status: 404 });
    }
    if (!(await canManageUpload(stored.transfer, request))) {
      return NextResponse.json({ error: 'You cannot upload to this transfer.' }, { status: 401 });
    }
    if (stored.transfer.status !== 'uploading') {
      return NextResponse.json({ error: 'This transfer is no longer accepting uploads.' }, { status: 409 });
    }
    if (Date.now() > new Date(stored.transfer.expires_at).getTime()) {
      return NextResponse.json({ error: 'This transfer has expired.' }, { status: 410 });
    }

    const file = stored.files.find((candidate) => candidate.id === params.fileId);
    if (!file || file.status !== 'uploading' || !file.multipart_upload_id) {
      return NextResponse.json({ error: 'File upload was not found.' }, { status: 404 });
    }

    const body: unknown = await request.json();
    if (
      typeof body !== 'object' ||
      body === null ||
      !('partNumbers' in body) ||
      !Array.isArray(body.partNumbers) ||
      body.partNumbers.length === 0 ||
      body.partNumbers.length > 100 ||
      body.partNumbers.some(
        (partNumber) =>
          typeof partNumber !== 'number' ||
          !Number.isInteger(partNumber) ||
          partNumber < 1 ||
          partNumber > R2_MAX_PARTS
      )
    ) {
      return NextResponse.json({ error: 'Invalid multipart upload request.' }, { status: 400 });
    }

    const expectedPartCount = Math.ceil(file.size / R2_PART_SIZE_BYTES);
    if (body.partNumbers.some((partNumber) => partNumber > expectedPartCount)) {
      return NextResponse.json({ error: 'Invalid part number.' }, { status: 400 });
    }

    const bucket = getR2Bucket();
    const s3 = getR2Client();
    const parts = await Promise.all(
      body.partNumbers.map(async (partNumber) => ({
        partNumber,
        url: await getSignedUrl(
          s3,
          new UploadPartCommand({
            Bucket: bucket,
            Key: file.object_key,
            UploadId: file.multipart_upload_id!,
            PartNumber: partNumber,
          }),
          { expiresIn: 15 * 60 }
        ),
      }))
    );

    return NextResponse.json({ parts });
  } catch (error) {
    console.error('Unable to sign transfer upload parts:', error);
    return NextResponse.json({ error: 'Could not authorize file upload.' }, { status: 500 });
  }
}
