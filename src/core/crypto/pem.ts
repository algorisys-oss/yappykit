import { toBase64 } from './hash';

/** PEM armour and Base64url: the two ways keys and tokens get written as text. */

export class PemError extends Error {
  override name = 'PemError';
}

export function toPem(label: string, der: Uint8Array): string {
  const b64 = toBase64(der);
  const lines = b64.match(/.{1,64}/g) ?? [];
  return `-----BEGIN ${label}-----\n${lines.join('\n')}\n-----END ${label}-----\n`;
}

export function fromPem(text: string): { label: string; der: Uint8Array } {
  const m = /-----BEGIN ([A-Z0-9 ]+)-----([\s\S]*?)-----END ([A-Z0-9 ]+)-----/.exec(text);
  if (!m) throw new PemError('This is not a PEM key. It should start with a line like -----BEGIN PRIVATE KEY-----.');
  if (m[1] !== m[3]) throw new PemError(`The key starts with BEGIN ${m[1]} but ends with END ${m[3]}.`);
  const body = m[2]!.replace(/\s+/g, '');
  let bin: string;
  try {
    bin = atob(body);
  } catch {
    throw new PemError('The text between the BEGIN and END lines is not valid Base64.');
  }
  return { label: m[1]!, der: Uint8Array.from(bin, (c) => c.charCodeAt(0)) };
}

export const b64urlEncode = (b: Uint8Array): string =>
  toBase64(b).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');

/** Throws on anything outside the URL-safe alphabet, so callers can name the bad part. */
export function b64urlDecode(s: string): Uint8Array {
  if (!/^[A-Za-z0-9_-]*$/.test(s) || s.length % 4 === 1) throw new PemError('Not valid Base64url.');
  const b64 = s.replace(/-/g, '+').replace(/_/g, '/') + '='.repeat((4 - (s.length % 4)) % 4);
  return Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
}
