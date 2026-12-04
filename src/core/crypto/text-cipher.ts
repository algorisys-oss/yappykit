import { toBase64 } from './hash';

/**
 * Password-based text encryption, through WebCrypto only.
 *
 * THE FORMAT. One line of five fields joined by dots:
 *
 *   ykenc1.<iterations>.<salt>.<iv>.<ciphertext>
 *
 *   ykenc1      the format's name and version. A future change of algorithm
 *               gets a new version, so an old string never decrypts wrongly.
 *   iterations  PBKDF2 rounds, in decimal (600000 by default).
 *   salt        16 random bytes for PBKDF2, Base64url without padding.
 *   iv          12 random bytes for AES-GCM, Base64url without padding.
 *   ciphertext  AES-256-GCM output: the UTF-8 text encrypted, followed by the
 *               16-byte authentication tag, Base64url without padding.
 *
 * The key is PBKDF2-HMAC-SHA-256(password, salt, iterations), 256 bits. The
 * text "ykenc1.<iterations>" is passed to GCM as additional data, so editing
 * the header fails the tag check like any other edit.
 *
 * Everything needed to decrypt, except the password, is in the string, so any
 * AES-GCM implementation can read it with this description. Dots and Base64url
 * survive email and chat without escaping.
 *
 * GCM cannot tell a wrong password from a changed string: both fail the tag
 * check. So the message names both, and nothing is ever returned unless the
 * tag matched.
 */

/** OWASP's 2023 figure for PBKDF2-HMAC-SHA-256. */
export const ITERATIONS = 600_000;
/** A pasted string chooses its own count; past this one it would hang the tab for minutes. */
export const MAX_ITERATIONS = 10_000_000;
/** Base64 work runs on the main thread, so the input is capped well under a second. */
export const MAX_CHARS = 5_000_000;

const VERSION = 'ykenc1';
const SALT_BYTES = 16;
const IV_BYTES = 12;
const TAG_BYTES = 16;

export class CipherError extends Error {
  override name = 'CipherError';
}

const utf8 = new TextEncoder();

const toB64url = (b: Uint8Array) => toBase64(b).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');

function fromB64url(s: string, what: string): Uint8Array<ArrayBuffer> {
  if (!/^[A-Za-z0-9_-]*$/.test(s) || s.length % 4 === 1) throw new CipherError(`The ${what} part is damaged: it is not Base64url.`);
  const bin = atob(s.replace(/-/g, '+').replace(/_/g, '/') + '='.repeat((4 - (s.length % 4)) % 4));
  return Uint8Array.from(bin, (c) => c.charCodeAt(0));
}

function tooLong(chars: number): CipherError {
  return new CipherError(
    `That is ${chars.toLocaleString('en')} characters. This tool takes up to ${MAX_CHARS.toLocaleString('en')} at a time: split it and work in parts.`,
  );
}

async function deriveKey(password: string, salt: Uint8Array<ArrayBuffer>, iterations: number): Promise<CryptoKey> {
  const base = await crypto.subtle.importKey('raw', utf8.encode(password), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey(
    { name: 'PBKDF2', hash: 'SHA-256', salt, iterations },
    base,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt'],
  );
}

export interface EncryptOptions {
  iterations?: number;
  /** Fixed salt and IV, for tests only. A reused IV under one key breaks GCM. */
  salt?: Uint8Array<ArrayBuffer>;
  iv?: Uint8Array<ArrayBuffer>;
}

export async function encryptText(text: string, password: string, o: EncryptOptions = {}): Promise<string> {
  if (text === '') throw new CipherError('Type or paste the text to encrypt.');
  if (password === '') throw new CipherError('Choose a password.');
  if (text.length > MAX_CHARS) throw tooLong(text.length);
  const iterations = o.iterations ?? ITERATIONS;
  const salt = o.salt ?? crypto.getRandomValues(new Uint8Array(SALT_BYTES));
  const iv = o.iv ?? crypto.getRandomValues(new Uint8Array(IV_BYTES));
  const header = `${VERSION}.${iterations}`;
  const key = await deriveKey(password, salt, iterations);
  const body = await crypto.subtle.encrypt({ name: 'AES-GCM', iv, additionalData: utf8.encode(header) }, key, utf8.encode(text));
  return [header, toB64url(salt), toB64url(iv), toB64url(new Uint8Array(body))].join('.');
}

export async function decryptText(token: string, password: string): Promise<string> {
  if (token.length > MAX_CHARS) throw tooLong(token.length);
  // Mail clients and chat apps wrap long lines; whitespace is never part of the format.
  const s = token.replace(/\s+/g, '');
  if (s === '') throw new CipherError('Paste the encrypted text.');
  const parts = s.split('.');
  if (!/^ykenc\d+$/.test(parts[0]!)) {
    throw new CipherError('This does not look like text encrypted here. It should start with "ykenc1.".');
  }
  if (parts[0] !== VERSION) throw new CipherError(`This was encrypted with format version "${parts[0]}", which this page does not know.`);
  if (parts.length !== 5) throw new CipherError('This encrypted text is incomplete: some of it was lost when it was copied.');
  if (password === '') throw new CipherError('Type the password it was encrypted with.');
  const [, iterText, saltText, ivText, bodyText] = parts as [string, string, string, string, string];
  if (!/^[1-9]\d{0,8}$/.test(iterText) || Number(iterText) > MAX_ITERATIONS) {
    throw new CipherError(`The iterations field "${iterText.slice(0, 12)}" is not a count this page will run (1 to ${MAX_ITERATIONS.toLocaleString('en')}).`);
  }
  const salt = fromB64url(saltText, 'salt');
  const iv = fromB64url(ivText, 'IV');
  const body = fromB64url(bodyText, 'ciphertext');
  if (salt.length !== SALT_BYTES || iv.length !== IV_BYTES || body.length < TAG_BYTES) {
    throw new CipherError('This encrypted text is incomplete: some of it was lost when it was copied.');
  }
  const key = await deriveKey(password, salt, Number(iterText));
  let plain: ArrayBuffer;
  try {
    plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv, additionalData: utf8.encode(`${VERSION}.${iterText}`) }, key, body);
  } catch {
    throw new CipherError('Wrong password, or the encrypted text was changed after it was made. Nothing was decrypted.');
  }
  return new TextDecoder().decode(plain);
}
