import { hmac, type ShaAlgorithm } from './hash';

/**
 * One-time passwords as authenticator apps make them: HOTP (RFC 4226) and its
 * time-based form, TOTP (RFC 6238).
 */

export class OtpError extends Error {
  override name = 'OtpError';
}

export type OtpAlgorithm = Extract<ShaAlgorithm, 'SHA-1' | 'SHA-256' | 'SHA-512'>;

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';

/**
 * A secret as apps show it: Base32, often in groups of four, sometimes lower
 * case, rarely padded. All of that is accepted; a character outside the
 * alphabet is named, since 0, 1 and 8 are the usual typos for O, I and B.
 */
export function base32ToBytes(input: string): Uint8Array {
  const s = input.replace(/[\s-]+/g, '').replace(/=+$/, '').toUpperCase();
  if (s === '') throw new OtpError('The secret is empty.');
  const out: number[] = [];
  let bits = 0;
  let value = 0;
  for (const c of s) {
    const v = ALPHABET.indexOf(c);
    if (v < 0) {
      throw new OtpError(`"${c}" cannot be in a secret. Secrets use only A to Z and 2 to 7 (no 0, 1, 8 or 9).`);
    }
    value = ((value << 5) | v) & 0xfff;
    bits += 5;
    if (bits >= 8) {
      out.push((value >>> (bits - 8)) & 0xff);
      bits -= 8;
    }
  }
  return Uint8Array.from(out);
}

/** The HOTP code for one counter value: HMAC, dynamic truncation, then the last `digits` decimal digits. */
export async function hotp(key: Uint8Array, counter: number, digits = 6, algorithm: OtpAlgorithm = 'SHA-1'): Promise<string> {
  const msg = new Uint8Array(8);
  const view = new DataView(msg.buffer);
  view.setUint32(0, Math.floor(counter / 2 ** 32));
  view.setUint32(4, counter >>> 0);
  const mac = await hmac(algorithm, key, msg);
  const offset = mac[mac.length - 1]! & 0x0f;
  const bin =
    ((mac[offset]! & 0x7f) << 24) | (mac[offset + 1]! << 16) | (mac[offset + 2]! << 8) | mac[offset + 3]!;
  return String(bin % 10 ** digits).padStart(digits, '0');
}

export interface TotpOptions {
  /** Milliseconds since the epoch. */
  at?: number;
  digits?: number;
  period?: number;
  algorithm?: OtpAlgorithm;
}

export function totp(key: Uint8Array, o: TotpOptions = {}): Promise<string> {
  const period = o.period ?? 30;
  const step = Math.floor((o.at ?? Date.now()) / 1000 / period);
  return hotp(key, step, o.digits ?? 6, o.algorithm ?? 'SHA-1');
}

/** Whole seconds until the code changes, from `period` down to 1. */
export function secondsLeft(at: number, period: number): number {
  return period - (Math.floor(at / 1000) % period);
}

export interface OtpauthLink {
  type: 'totp';
  issuer: string;
  account: string;
  secret: string;
  algorithm: OtpAlgorithm;
  digits: number;
  period: number;
}

const ALGORITHMS: Record<string, OtpAlgorithm> = { SHA1: 'SHA-1', SHA256: 'SHA-256', SHA512: 'SHA-512' };

/**
 * The settings inside an otpauth:// link, the text a setup QR code holds.
 * Format: otpauth://totp/Issuer:account?secret=...&issuer=...&algorithm=...&digits=...&period=...
 */
export function parseOtpauth(link: string): OtpauthLink {
  const m = /^otpauth:\/\/([a-z]+)\/([^?]*)(?:\?(.*))?$/i.exec(link.trim());
  if (!m) throw new OtpError('This is not an otpauth:// link. It should start with otpauth://totp/.');
  const type = m[1]!.toLowerCase();
  if (type === 'hotp') {
    throw new OtpError('This is a counter-based (HOTP) link. This tool makes time-based codes only.');
  }
  if (type !== 'totp') throw new OtpError(`"${type}" is not a kind of one-time password this tool knows.`);

  const params = new URLSearchParams(m[3] ?? '');
  const label = decodeURIComponent(m[2]!);
  const colon = label.indexOf(':');
  const labelIssuer = colon >= 0 ? label.slice(0, colon).trim() : '';
  const account = (colon >= 0 ? label.slice(colon + 1) : label).trim();

  const secret = (params.get('secret') ?? '').replace(/\s+/g, '').toUpperCase();
  if (!secret) throw new OtpError('The link has no secret in it, so there is nothing to make codes from.');
  base32ToBytes(secret);

  const algName = (params.get('algorithm') ?? 'SHA1').toUpperCase().replace('-', '');
  const algorithm = ALGORITHMS[algName];
  if (!algorithm) throw new OtpError(`The link asks for "${params.get('algorithm')}", which is not SHA1, SHA256 or SHA512.`);

  const digits = Number(params.get('digits') ?? 6);
  if (![6, 7, 8].includes(digits)) throw new OtpError(`The link asks for ${params.get('digits')} digits; codes have 6, 7 or 8.`);

  const period = Number(params.get('period') ?? 30);
  if (!Number.isInteger(period) || period < 1) throw new OtpError(`"${params.get('period')}" is not a period in seconds.`);

  return { type: 'totp', issuer: params.get('issuer') ?? labelIssuer, account, secret, algorithm, digits, period };
}
