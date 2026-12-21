import type { GenericDatabaseReader, GenericDataModel } from 'convex/server';

const HEX_COLOR_RE = /^#[0-9A-Fa-f]{6}$/;
const COUNTRY_ID_RE = /^[A-Z]{3}$/;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const PBKDF2_ITERATIONS = 100_000;
const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000; // 7 days

function bytesToHex(bytes: Uint8Array): string {
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

function hexToBytes(hex: string): Uint8Array {
  const bytes = new Uint8Array(hex.length / 2);
  for (let i = 0; i < bytes.length; i++) {
    bytes[i] = parseInt(hex.slice(i * 2, i * 2 + 2), 16);
  }
  return bytes;
}

function timingSafeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

export function generateRandomHex(byteLength = 32): string {
  const bytes = new Uint8Array(byteLength);
  crypto.getRandomValues(bytes);
  return bytesToHex(bytes);
}

export async function sha256Hex(value: string): Promise<string> {
  const encoded = new TextEncoder().encode(value);
  const digest = await crypto.subtle.digest('SHA-256', encoded);
  return bytesToHex(new Uint8Array(digest));
}

export async function hashPassword(password: string, existingSaltHex?: string): Promise<{
  hash: string;
  salt: string;
}> {
  const saltHex = existingSaltHex ?? generateRandomHex(16);
  const saltBytes = hexToBytes(saltHex);
  const keyMaterial = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(password),
    'PBKDF2',
    false,
    ['deriveBits']
  );

  const derivedBits = await crypto.subtle.deriveBits(
    {
      name: 'PBKDF2',
      salt: saltBytes.buffer as ArrayBuffer,
      iterations: PBKDF2_ITERATIONS,
      hash: 'SHA-256',
    },
    keyMaterial,
    256
  );

  return {
    hash: bytesToHex(new Uint8Array(derivedBits)),
    salt: saltHex,
  };
}

export async function verifyPassword(
  password: string,
  expectedHash: string,
  saltHex: string
): Promise<boolean> {
  const { hash } = await hashPassword(password, saltHex);
  return timingSafeEqual(hash, expectedHash);
}

export function getSessionExpiry(): number {
  return Date.now() + SESSION_TTL_MS;
}

export function normalizeEmail(raw: string): string {
  const email = raw.trim().toLowerCase();
  if (email.length > 254 || !EMAIL_RE.test(email)) {
    throw new Error('Geçerli bir e-posta adresi gir.');
  }
  return email;
}

export function sanitizeDisplayName(raw: string): string {
  const cleaned = raw.replace(/\s+/g, ' ').trim().slice(0, 32);
  if (cleaned.length < 2) {
    throw new Error('Komutan adı en az 2 karakter olmalıdır.');
  }
  return cleaned;
}

export function sanitizeColor(raw: string): string {
  return HEX_COLOR_RE.test(raw) ? raw : '#D97706';
}

export function assertValidCountryId(raw: string): string {
  const id = raw.trim().toUpperCase();
  if (!COUNTRY_ID_RE.test(id)) {
    throw new Error('Geçersiz ülke kodu.');
  }
  return id;
}

export async function requireAuthenticatedUser(
  db: GenericDatabaseReader<GenericDataModel>,
  sessionToken: string
): Promise<{ uid: string; sessionId: string }> {
  if (!sessionToken || sessionToken.length < 32 || sessionToken.length > 128) {
    throw new Error('Oturum doğrulanamadı. Lütfen tekrar giriş yap.');
  }

  const tokenHash = await sha256Hex(sessionToken);
  const session = await db
    .query('sessions')
    .withIndex('by_token_hash', (q) => q.eq('tokenHash', tokenHash))
    .unique();

  if (!session || typeof session.expiresAt !== 'number' || session.expiresAt < Date.now()) {
    throw new Error('Oturum süresi dolmuş. Lütfen tekrar giriş yap.');
  }

  return {
    uid: String(session.userId),
    sessionId: String(session._id),
  };
}
