/**
 * Password hashing and verification utilities using Web Crypto / Node crypto
 */
export async function hashPassword(password: string): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(password.trim());
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}

export async function verifyPassword(inputPassword: string, expectedHash: string): Promise<boolean> {
  const computedHash = await hashPassword(inputPassword);
  return computedHash.toLowerCase() === expectedHash.toLowerCase();
}

