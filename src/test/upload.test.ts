import { describe, it, expect, vi, afterEach } from 'vitest';
import {
  clampPercentage,
  calculateProgressPercentage,
  uploadTransferWithProgress,
  UploadProgressState,
} from '@/lib/upload';

describe('upload progress utilities', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  describe('clampPercentage', () => {
    it('clamps values strictly between 0 and 100', () => {
      expect(clampPercentage(-15)).toBe(0);
      expect(clampPercentage(0)).toBe(0);
      expect(clampPercentage(42.6)).toBe(43);
      expect(clampPercentage(100)).toBe(100);
      expect(clampPercentage(135)).toBe(100);
      expect(clampPercentage(NaN)).toBe(0);
      expect(clampPercentage(Infinity)).toBe(0);
    });
  });

  describe('calculateProgressPercentage', () => {
    it('calculates rounded percentage when lengthComputable is true', () => {
      expect(calculateProgressPercentage(512, 1024, true)).toBe(50);
      expect(calculateProgressPercentage(1, 3, true)).toBe(33);
      expect(calculateProgressPercentage(1024, 1024, true)).toBe(100);
      expect(calculateProgressPercentage(1500, 1024, true)).toBe(100);
    });

    it('returns 0 for uncomputable or invalid totals', () => {
      expect(calculateProgressPercentage(500, 1000, false)).toBe(0);
      expect(calculateProgressPercentage(500, 0, true)).toBe(0);
      expect(calculateProgressPercentage(-10, 100, true)).toBe(0);
    });
  });

  describe('uploadTransferWithProgress', () => {
    it('emits real XHR upload progress events and resolves with response JSON', async () => {
      const progressEvents: UploadProgressState[] = [];

      class MockXHR {
        status = 200;
        responseText = JSON.stringify({
          id: 'wt_test1234',
          fileCount: 1,
          totalSize: 1024,
          expiresIn: '1-week',
          expiresAt: '2026-12-06T00:00:00.000Z',
          hasPassword: false,
        });

        private listeners: Record<string, Array<(ev?: any) => void>> = {};
        upload = {
          listeners: {} as Record<string, Array<(ev?: any) => void>>,
          addEventListener: (type: string, cb: (ev?: any) => void) => {
            this.upload.listeners[type] = this.upload.listeners[type] || [];
            this.upload.listeners[type].push(cb);
          },
          emit: (type: string, ev?: any) => {
            (this.upload.listeners[type] || []).forEach((cb) => cb(ev));
          },
        };

        addEventListener(type: string, cb: (ev?: any) => void) {
          this.listeners[type] = this.listeners[type] || [];
          this.listeners[type].push(cb);
        }

        open = vi.fn();
        setRequestHeader = vi.fn();
        abort = vi.fn(() => {
          (this.listeners.abort || []).forEach((cb) => cb());
        });

        send = vi.fn(() => {
          this.upload.emit('loadstart');
          this.upload.emit('progress', { lengthComputable: true, loaded: 500, total: 1000 });
          this.upload.emit('progress', { lengthComputable: true, loaded: 1000, total: 1000 });
          this.upload.emit('load');
          (this.listeners.load || []).forEach((cb) => cb());
        });
      }

      vi.stubGlobal('XMLHttpRequest', MockXHR);

      const result = await uploadTransferWithProgress(
        {
          files: [
            {
              id: 'f1',
              name: 'doc.txt',
              size: 1024,
              type: 'text/plain',
              contentBase64: 'aGVsbG8=',
            },
          ],
          expiresIn: '1-week',
        },
        {
          onProgress: (state) => progressEvents.push(state),
        }
      );

      expect(result.id).toBe('wt_test1234');
      expect(progressEvents.some((e) => e.phase === 'uploading' && e.percentage === 50)).toBe(true);
      expect(progressEvents.some((e) => e.phase === 'processing' && e.percentage === 99)).toBe(true);
      expect(progressEvents[progressEvents.length - 1]).toMatchObject({
        phase: 'complete',
        percentage: 100,
      });
    });

    it('aborts cleanly via AbortSignal', async () => {
      class AbortableMockXHR {
        private listeners: Record<string, Array<(ev?: any) => void>> = {};
        upload = {
          addEventListener: vi.fn(),
        };
        addEventListener(type: string, cb: (ev?: any) => void) {
          this.listeners[type] = this.listeners[type] || [];
          this.listeners[type].push(cb);
        }
        open = vi.fn();
        setRequestHeader = vi.fn();
        abort = vi.fn(() => {
          (this.listeners.abort || []).forEach((cb) => cb());
        });
        send = vi.fn();
      }

      vi.stubGlobal('XMLHttpRequest', AbortableMockXHR);
      const controller = new AbortController();

      const promise = uploadTransferWithProgress(
        {
          files: [
            {
              id: 'f1',
              name: 'doc.txt',
              size: 10,
              type: 'text/plain',
              contentBase64: 'aGVsbG8=',
            },
          ],
          expiresIn: '1-week',
        },
        { signal: controller.signal }
      );

      controller.abort();
      await expect(promise).rejects.toThrow('Upload cancelled');
    });
  });
});
