import type { ExpiryOption } from './types';
import {
  calculateProgressPercentage,
  type CreateTransferResponse,
  type UploadProgressState,
} from './upload';

interface PreparedFile {
  id: string;
  name: string;
  size: number;
  type: string;
  partCount: number;
}

interface PreparedTransfer {
  id: string;
  files: PreparedFile[];
  partSizeBytes: number;
  uploadToken: string | null;
}

interface SignedPart {
  partNumber: number;
  url: string;
}

interface UploadedPart {
  partNumber: number;
  etag: string;
}

function getErrorMessage(body: unknown, fallback: string): string {
  if (
    typeof body === 'object' &&
    body !== null &&
    'error' in body &&
    typeof body.error === 'string'
  ) {
    return body.error;
  }
  return fallback;
}

async function postJson<T>(
  url: string,
  body: unknown,
  options: { signal: AbortSignal; uploadToken: string | null }
): Promise<T> {
  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(options.uploadToken ? { 'x-upload-token': options.uploadToken } : {}),
    },
    body: JSON.stringify(body),
    signal: options.signal,
  });
  const result: unknown = await response.json().catch(() => null);
  if (!response.ok) {
    throw new Error(getErrorMessage(result, `Request failed (HTTP ${response.status}).`));
  }
  return result as T;
}

function uploadPart(
  part: SignedPart,
  blob: Blob,
  signal: AbortSignal,
  onProgress: (loaded: number) => void
): Promise<UploadedPart> {
  return new Promise((resolve, reject) => {
    if (signal.aborted) {
      reject(new DOMException('Upload cancelled', 'AbortError'));
      return;
    }

    const xhr = new XMLHttpRequest();
    const cleanup = () => signal.removeEventListener('abort', handleAbort);
    const handleAbort = () => xhr.abort();
    signal.addEventListener('abort', handleAbort, { once: true });

    xhr.open('PUT', part.url, true);
    xhr.upload.addEventListener('progress', (event) => {
      onProgress(Math.min(event.loaded, blob.size));
    });
    xhr.addEventListener('load', () => {
      cleanup();
      if (xhr.status < 200 || xhr.status >= 300) {
        reject(new Error(`Storage rejected a file part (HTTP ${xhr.status}).`));
        return;
      }

      const etag = xhr.getResponseHeader('ETag');
      if (!etag) {
        reject(new Error('Storage did not return a part receipt. Check the bucket CORS settings.'));
        return;
      }
      onProgress(blob.size);
      resolve({ partNumber: part.partNumber, etag });
    });
    xhr.addEventListener('error', () => {
      cleanup();
      reject(new Error('Network error while uploading a file part. Check your connection and R2 CORS settings.'));
    });
    xhr.addEventListener('abort', () => {
      cleanup();
      reject(new DOMException('Upload cancelled', 'AbortError'));
    });
    xhr.send(blob);
  });
}

export async function uploadR2Transfer(
  files: File[],
  options: {
    expiresIn: ExpiryOption;
    password?: string;
    signal: AbortSignal;
    onProgress?: (state: UploadProgressState) => void;
  }
): Promise<CreateTransferResponse> {
  const { signal, onProgress } = options;
  const totalBytes = files.reduce((total, file) => total + file.size, 0);
  const prepared = await postJson<PreparedTransfer>(
    '/api/transfers/prepare',
    {
      files: files.map((file) => ({
        name: file.name,
        size: file.size,
        type: file.type || 'application/octet-stream',
      })),
      expiresIn: options.expiresIn,
      password: options.password,
    },
    { signal, uploadToken: null }
  );

  const partsByFile = new Map<string, UploadedPart[]>();
  const progressByPart = new Map<string, number>();
  const reportProgress = (phase: UploadProgressState['phase']) => {
    const loadedBytes = Array.from(progressByPart.values()).reduce((sum, loaded) => sum + loaded, 0);
    onProgress?.({
      phase,
      percentage:
        phase === 'complete'
          ? 100
          : Math.min(99, calculateProgressPercentage(loadedBytes, totalBytes, totalBytes > 0)),
      loadedBytes: Math.min(loadedBytes, totalBytes),
      totalBytes,
    });
  };

  for (let fileIndex = 0; fileIndex < prepared.files.length; fileIndex++) {
    const preparedFile = prepared.files[fileIndex];
    const sourceFile = files[fileIndex];
    if (preparedFile.partCount === 0) continue;

    const uploadedParts: UploadedPart[] = [];
    for (let startPart = 1; startPart <= preparedFile.partCount; startPart += 4) {
      const partNumbers = Array.from(
        { length: Math.min(4, preparedFile.partCount - startPart + 1) },
        (_, index) => startPart + index
      );
      const signed = await postJson<{ parts: SignedPart[] }>(
        `/api/transfers/${prepared.id}/files/${preparedFile.id}/sign`,
        { partNumbers },
        { signal, uploadToken: prepared.uploadToken }
      );

      let nextIndex = 0;
      await Promise.all(
        Array.from({ length: Math.min(4, signed.parts.length) }, async () => {
          while (nextIndex < signed.parts.length) {
            const part = signed.parts[nextIndex++];
            const start = (part.partNumber - 1) * prepared.partSizeBytes;
            const blob = sourceFile.slice(
              start,
              Math.min(start + prepared.partSizeBytes, sourceFile.size)
            );
            const key = `${preparedFile.id}:${part.partNumber}`;
            progressByPart.set(key, 0);
            const uploadedPart = await uploadPart(part, blob, signal, (loaded) => {
              progressByPart.set(key, loaded);
              reportProgress('uploading');
            });
            uploadedParts.push(uploadedPart);
          }
        })
      );
    }

    partsByFile.set(preparedFile.id, uploadedParts.sort((a, b) => a.partNumber - b.partNumber));
  }

  reportProgress('processing');
  const result = await postJson<CreateTransferResponse>(
    `/api/transfers/${prepared.id}/complete`,
    {
      files: prepared.files
        .filter((file) => file.partCount > 0)
        .map((file) => ({ id: file.id, parts: partsByFile.get(file.id) ?? [] })),
    },
    { signal, uploadToken: prepared.uploadToken }
  );
  reportProgress('complete');
  return result;
}
