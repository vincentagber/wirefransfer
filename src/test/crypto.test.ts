import { describe, it, expect } from 'vitest';
import { hashPassword, verifyPassword } from '@/lib/crypto';

describe('crypto', () => {
  it('hashes passwords consistently using SHA-256', async () => {
    const hash1 = await hashPassword('SecretPass123!');
    const hash2 = await hashPassword('SecretPass123!');
    expect(hash1).toBe(hash2);
    expect(hash1.length).toBe(64); // SHA-256 hex length
  });

  it('correctly verifies matching passwords', async () => {
    const hash = await hashPassword('SuperSecurePassword');
    const isValid = await verifyPassword('SuperSecurePassword', hash);
    expect(isValid).toBe(true);
  });

  it('rejects incorrect passwords', async () => {
    const hash = await hashPassword('SuperSecurePassword');
    const isValid = await verifyPassword('WrongPassword', hash);
    expect(isValid).toBe(false);
  });

  it('handles empty or whitespace trimmed inputs', async () => {
    const hash = await hashPassword('  passwordWithSpaces  ');
    const isValid = await verifyPassword('passwordWithSpaces', hash);
    expect(isValid).toBe(true);
  });
});

