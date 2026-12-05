import { createClient } from '@supabase/supabase-js';

let supabase: ReturnType<typeof createClient> | null = null;

export function isSupabaseStorageConfigured(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
      process.env.SUPABASE_SERVICE_ROLE_KEY &&
      process.env.SUPABASE_STORAGE_BUCKET
  );
}

export function getSupabaseBucket(): string {
  const bucket = process.env.SUPABASE_STORAGE_BUCKET;
  if (!bucket) throw new Error('SUPABASE_STORAGE_BUCKET is not configured.');
  return bucket;
}

export function getSupabaseClient() {
  if (supabase) return supabase;

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) {
    throw new Error('Supabase storage is not configured.');
  }

  supabase = createClient(url, key, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
  return supabase;
}

export async function createSignedUploadUrl(objectKey: string): Promise<{ url: string; token: string }> {
  const supabase = getSupabaseClient();
  const bucket = getSupabaseBucket();
  const { data, error } = await supabase.storage.from(bucket).createSignedUploadUrl(objectKey);
  if (error) throw error;
  if (!data?.signedUrl || !data?.token) {
    throw new Error('Supabase Storage did not return a signed upload URL.');
  }
  return { url: data.signedUrl, token: data.token };
}

export async function createSignedDownloadUrl(objectKey: string, expiresIn: number): Promise<string> {
  const supabase = getSupabaseClient();
  const bucket = getSupabaseBucket();
  const { data, error } = await supabase.storage.from(bucket).createSignedUrl(objectKey, expiresIn);
  if (error) throw error;
  if (!data?.signedUrl) {
    throw new Error('Supabase Storage did not return a signed download URL.');
  }
  return data.signedUrl;
}

export async function objectExists(objectKey: string): Promise<boolean> {
  const supabase = getSupabaseClient();
  const bucket = getSupabaseBucket();
  const { data, error } = await supabase.storage.from(bucket).list('', {
    limit: 1,
    search: objectKey,
  });
  if (error) return false;
  return Array.isArray(data) && data.length > 0;
}

export async function uploadFile(objectKey: string, buffer: Uint8Array, contentType: string): Promise<void> {
  const supabase = getSupabaseClient();
  const bucket = getSupabaseBucket();
  const { error } = await supabase.storage.from(bucket).upload(objectKey, buffer, {
    contentType,
    cacheControl: '3600',
  });
  if (error) throw error;
}

export async function removeObject(objectKey: string): Promise<void> {
  const supabase = getSupabaseClient();
  const bucket = getSupabaseBucket();
  const { error } = await supabase.storage.from(bucket).remove([objectKey]);
  if (error) throw error;
}
