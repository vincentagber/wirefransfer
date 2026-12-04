import {
  AbortMultipartUploadCommand,
  DeleteObjectCommand,
} from '@aws-sdk/client-s3';
import { NextResponse } from 'next/server';
import { getR2Bucket, getR2Client, isR2Configured } from '@/lib/r2';
import { getStoredTransfer } from '@/lib/r2-transfer-store';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';

export const runtime = 'nodejs';

export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret) {
    return NextResponse.json({ error: 'Cleanup job is not configured.' }, { status: 503 });
  }
  if (request.headers.get('authorization') !== `Bearer ${secret}`) {
    return NextResponse.json({ error: 'Unauthorized.' }, { status: 401 });
  }
  if (!isR2Configured()) {
    return NextResponse.json({ error: 'R2 storage is not configured.' }, { status: 503 });
  }

  try {
    const now = new Date();
    const abandonedBefore = new Date(now.getTime() - 24 * 60 * 60 * 1000);
    const supabase = createSupabaseAdminClient();
    const { data: expired, error } = await supabase
      .from('transfers')
      .select('id')
      .or(
        `status.eq.expired,and(status.eq.complete,expires_at.lt.${now.toISOString()}),and(status.eq.uploading,created_at.lt.${abandonedBefore.toISOString()})`
      )
      .limit(50);
    if (error) throw error;

    const s3 = getR2Client();
    const bucket = getR2Bucket();
    const transferIds = (expired ?? []).map((transfer) => transfer.id as string);
    for (const id of transferIds) {
      const stored = await getStoredTransfer(id);
      if (!stored) continue;

      for (const file of stored.files) {
        if (file.multipart_upload_id) {
          try {
            await s3.send(
              new AbortMultipartUploadCommand({
                Bucket: bucket,
                Key: file.object_key,
                UploadId: file.multipart_upload_id,
              })
            );
          } catch (error) {
            if (
              typeof error !== 'object' ||
              error === null ||
              !('name' in error) ||
              error.name !== 'NoSuchUpload'
            ) {
              throw error;
            }
          }
        }
        await s3.send(
          new DeleteObjectCommand({ Bucket: bucket, Key: file.object_key })
        );
      }

      const { error: deleteError } = await supabase
        .from('transfers')
        .delete()
        .eq('id', id);
      if (deleteError) throw deleteError;
    }

    return NextResponse.json({ cleaned: transferIds.length });
  } catch (error) {
    console.error('Unable to clean expired transfers:', error);
    return NextResponse.json(
      { error: 'Could not clean expired transfers.' },
      { status: 500 }
    );
  }
}
