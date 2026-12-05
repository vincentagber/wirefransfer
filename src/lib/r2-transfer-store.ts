import { createSupabaseAdminClient } from './supabase/admin';
import { formatExpiryLabel } from './formatters';
import type { TransferMetadataResponse } from './types';

export interface StoredTransfer {
  id: string;
  owner_id: string | null;
  upload_token_hash: string | null;
  status: 'uploading' | 'complete' | 'expired';
  expires_in: '1-day' | '3-days' | '1-week' | '2-weeks' | '1-month';
  expires_at: string;
  total_size: number;
  file_count: number;
  password_hash: string | null;
  download_count: number;
  created_at: string;
}

export interface StoredTransferFile {
  id: string;
  transfer_id: string;
  object_key: string;
  multipart_upload_id: string | null;
  name: string;
  size: number;
  content_type: string;
  status: 'uploading' | 'complete';
  created_at: string;
}

export interface StoredTransferWithFiles {
  transfer: StoredTransfer;
  files: StoredTransferFile[];
}

export function isPersistentTransferStorageConfigured(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
      process.env.SUPABASE_SERVICE_ROLE_KEY &&
      process.env.SUPABASE_STORAGE_BUCKET
  );
}

export async function getStoredTransfer(id: string): Promise<StoredTransferWithFiles | null> {
  const supabase = createSupabaseAdminClient();
  const { data: transfer, error: transferError } = await supabase
    .from('transfers')
    .select(
      'id,owner_id,upload_token_hash,status,expires_in,expires_at,total_size,file_count,password_hash,download_count,created_at'
    )
    .eq('id', id)
    .maybeSingle();

  if (transferError) throw transferError;
  if (!transfer) return null;

  const { data: files, error: filesError } = await supabase
    .from('transfer_files')
    .select('id,transfer_id,object_key,multipart_upload_id,name,size,content_type,status,created_at')
    .eq('transfer_id', id)
    .order('created_at', { ascending: true });

  if (filesError) throw filesError;
  return {
    transfer: transfer as StoredTransfer,
    files: (files ?? []) as StoredTransferFile[],
  };
}

export async function getStoredTransferMetadata(
  id: string
): Promise<TransferMetadataResponse | null> {
  const stored = await getStoredTransfer(id);
  if (!stored || stored.transfer.status !== 'complete') return null;

  const isExpired = Date.now() > new Date(stored.transfer.expires_at).getTime();
  return {
    id: stored.transfer.id,
    files: stored.files
      .filter((file) => file.status === 'complete')
      .map((file) => ({
        id: file.id,
        name: file.name,
        size: file.size,
        type: file.content_type,
      })),
    totalSize: stored.transfer.total_size,
    fileCount: stored.transfer.file_count,
    expiresIn: formatExpiryLabel(stored.transfer.expires_in),
    expiresAt: stored.transfer.expires_at,
    createdAt: stored.transfer.created_at,
    hasPassword: Boolean(stored.transfer.password_hash),
    downloadCount: stored.transfer.download_count,
    isExpired,
    downloadAllAvailable: false,
  };
}
