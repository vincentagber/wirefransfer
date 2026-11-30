import { describe, it, expect, vi, afterEach } from 'vitest';
import { copyTextToClipboard } from '@/lib/clipboard';

describe('clipboard utility', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('copies text using navigator.clipboard.writeText when available', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText },
      configurable: true,
    });

    const result = await copyTextToClipboard('http://localhost:3000/transfer/wt_12345678');
    expect(result).toBe(true);
    expect(writeText).toHaveBeenCalledWith('http://localhost:3000/transfer/wt_12345678');
  });

  it('falls back to document.execCommand when navigator.clipboard rejects', async () => {
    const writeText = vi.fn().mockRejectedValue(new Error('Permission denied'));
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText },
      configurable: true,
    });

    const execCommand = vi.fn().mockReturnValue(true);
    Object.defineProperty(document, 'execCommand', {
      value: execCommand,
      configurable: true,
    });

    const result = await copyTextToClipboard('http://localhost:3000/transfer/wt_fallback');
    expect(result).toBe(true);
    expect(execCommand).toHaveBeenCalledWith('copy');
  });

  it('returns false for empty text', async () => {
    expect(await copyTextToClipboard('')).toBe(false);
  });
});
