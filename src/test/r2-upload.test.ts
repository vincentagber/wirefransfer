import { afterEach, describe, expect, it, vi } from 'vitest';
import { uploadR2Transfer } from '@/lib/r2-upload';

function jsonResponse(body: unknown) {
  return {
    ok: true,
    json: async () => body,
  };
}

describe('R2 multipart upload', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('uploads file slices directly and completes with signed part receipts', async () => {
    const partSizes: number[] = [];
    const uploadTokens: string[] = [];
    let completionPayload: unknown;

    class MockXMLHttpRequest {
      status = 200;
      upload = { addEventListener: vi.fn() };
      private listeners = new Map<string, Array<() => void>>();
      private body: Blob | null = null;

      open = vi.fn();

      addEventListener(type: string, callback: () => void) {
        const listeners = this.listeners.get(type) ?? [];
        listeners.push(callback);
        this.listeners.set(type, listeners);
      }

      getResponseHeader(name: string) {
        return name === 'ETag' ? `"etag-${this.body?.size}"` : null;
      }

      send(body: Blob) {
        this.body = body;
        partSizes.push(body.size);
        this.listeners.get('load')?.forEach((callback) => callback());
      }
    }

    const fetchMock = vi.fn(async (input: string, init?: RequestInit) => {
      const body = typeof init?.body === 'string' ? JSON.parse(init.body) : null;
      const headers = init?.headers as Record<string, string> | undefined;
      if (headers?.['x-upload-token']) uploadTokens.push(headers['x-upload-token']);

      if (input === '/api/transfers/prepare') {
        return jsonResponse({
          id: 'wt_example',
          partSizeBytes: 2,
          uploadToken: 'upload-secret',
          files: [{ id: 'file_example', name: 'sample.bin', size: 5, type: 'application/octet-stream', partCount: 3 }],
        });
      }
      if (input.endsWith('/sign')) {
        return jsonResponse({
          parts: body.partNumbers.map((partNumber: number) => ({
            partNumber,
            url: `https://r2.example/part/${partNumber}`,
          })),
        });
      }
      if (input.endsWith('/complete')) {
        completionPayload = body;
        return jsonResponse({
          id: 'wt_example',
          fileCount: 1,
          totalSize: 5,
          expiresIn: '1 Week',
          expiresAt: '2026-12-11T00:00:00.000Z',
          hasPassword: false,
        });
      }
      throw new Error(`Unexpected request: ${input}`);
    });

    vi.stubGlobal('XMLHttpRequest', MockXMLHttpRequest);
    vi.stubGlobal('fetch', fetchMock);

    const result = await uploadR2Transfer([new File(['12345'], 'sample.bin')], {
      expiresIn: '1-week',
      signal: new AbortController().signal,
    });

    expect(result.id).toBe('wt_example');
    expect(partSizes.sort((a, b) => a - b)).toEqual([1, 2, 2]);
    expect(uploadTokens).toEqual(['upload-secret', 'upload-secret']);
    expect(completionPayload).toEqual({
      files: [
        {
          id: 'file_example',
          parts: [
            { partNumber: 1, etag: '"etag-2"' },
            { partNumber: 2, etag: '"etag-2"' },
            { partNumber: 3, etag: '"etag-1"' },
          ],
        },
      ],
    });
  });
});
