import { describe, expect, it } from 'vitest';
import { getSafeInternalPath } from '@/lib/redirects';

describe('internal auth redirects', () => {
  it('preserves local paths and query parameters', () => {
    expect(getSafeInternalPath('/plans?next=checkout')).toBe('/plans?next=checkout');
  });

  it('rejects protocol-relative and backslash-based external URLs', () => {
    expect(getSafeInternalPath('//example.com')).toBe('/plans');
    expect(getSafeInternalPath('/\\example.com')).toBe('/plans');
  });
});
