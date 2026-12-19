import crypto from 'crypto';

// AES-256-GCM encryption for IDs.
// Token format: base64url( IV(12) + AUTH_TAG(16) + CIPHERTEXT )
// Random IV per call -> same ID produces a different token every time.
//
// Requires ID_ENCRYPTION_KEY env var: 32-byte key, hex-encoded (64 chars).
// Generate with: node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"

const ALGORITHM = 'aes-256-gcm';
const IV_LENGTH = 12;
const AUTH_TAG_LENGTH = 16;

function getKey(): Buffer {
  const keyHex = process.env.ID_ENCRYPTION_KEY;

  if (!keyHex) {
    throw new Error('ID_ENCRYPTION_KEY is not set.');
  }

  const key = Buffer.from(keyHex, 'hex');

  if (key.length !== 32) {
    throw new Error('ID_ENCRYPTION_KEY must be 32 bytes (64 hex chars).');
  }

  return key;
}

function toBase64Url(buffer: Buffer): string {
  return buffer.toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromBase64Url(value: string): Buffer {
  const base64 = value.replace(/-/g, '+').replace(/_/g, '/');
  const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), '=');
  return Buffer.from(padded, 'base64');
}

export function encodeId(id: number | string): string {
  const key = getKey();
  const iv = crypto.randomBytes(IV_LENGTH);
  const cipher = crypto.createCipheriv(ALGORITHM, key, iv);

  const plaintext = Buffer.from(String(id), 'utf8');
  const encrypted = Buffer.concat([cipher.update(plaintext), cipher.final()]);
  const authTag = cipher.getAuthTag();

  return toBase64Url(Buffer.concat([iv, authTag, encrypted]));
}

export function decodeId(token: string): string {
  const key = getKey();
  const payload = fromBase64Url(token);

  if (payload.length < IV_LENGTH + AUTH_TAG_LENGTH) {
    throw new Error('Invalid ID token.');
  }

  const iv = payload.subarray(0, IV_LENGTH);
  const authTag = payload.subarray(IV_LENGTH, IV_LENGTH + AUTH_TAG_LENGTH);
  const ciphertext = payload.subarray(IV_LENGTH + AUTH_TAG_LENGTH);

  const decipher = crypto.createDecipheriv(ALGORITHM, key, iv);
  decipher.setAuthTag(authTag);

  const decrypted = Buffer.concat([decipher.update(ciphertext), decipher.final()]);
  return decrypted.toString('utf8');
}

export function decodeIdAsNumber(token: string): number {
  const decoded = decodeId(token);
  const num = Number(decoded);

  if (Number.isNaN(num)) {
    throw new Error('Decoded ID is not a valid number.');
  }

  return num;
}
