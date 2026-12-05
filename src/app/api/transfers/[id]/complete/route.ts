import { NextResponse } from 'next/server';
import { calculateExpiryDate, formatExpiryLabel } from '@/lib/formatters';
import { canManageUpload } from '@/lib/r2-upload-auth';
import { objectExists } from '@/lib/supabase-storage';
import { getStoredTransfer } from '@/lib/r2-transfer-store';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';

export const runtime = 'nodejs';

interface CompletedFileInput {
  id: string;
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
      typeof entry.id !== 'string'
    ) {
      return null;
    }
    files.push({ id: entry.id });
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

    const uploadFiles = stored.files.filter((file) => file.size > 0);
    if (
      files.length !== uploadFiles.length ||
      uploadFiles.some((file) => !files.some((input) => input.id === file.id))
    ) {
      return NextResponse.json({ error: 'One or more file uploads are incomplete.' }, { status: 400 });
    }

    const supabase = createSupabaseAdminClient();
    for (const file of uploadFiles.filter((candidate) => candidate.status === 'uploading')) {
      const exists = await objectExists(file.object_key);
      if (!exists) {
        return NextResponse.json(
          { error: 'File upload was not found in storage.' },
          { status: 404 }
        );
      }

      const { error } = await supabase
        .from('transfer_files')
        .update({ status: 'complete' })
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
