import { describe, expect, it } from 'vitest';
import { createUploadToken, hashUploadToken, verifyUploadToken } from '@/lib/r2';

describe('anonymous R2 upload tokens', () => {
  it('validates the token while storing only its hash', () => {
    const token = createUploadToken();
    const hash = hashUploadToken(token);

    expect(hash).not.toBe(token);
    expect(verifyUploadToken(token, hash)).toBe(true);
    expect(verifyUploadToken(`${token}wrong`, hash)).toBe(false);
  });
});
