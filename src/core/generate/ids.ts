import { cryptoBytes, randomString, type RandomBytes } from './random';

/** Random IDs and strings: nanoid, character sets, raw secrets, and how strong each is. */

/** nanoid's own alphabet: URL-safe, 64 characters, so every byte maps without bias. */
export const NANOID_ALPHABET = 'useandom-26T198340PX75pxJACKVERYMINDBUSHWOLF_GQZbfghjklqvwyzrict';

export function nanoid(size = 21, alphabet = NANOID_ALPHABET, bytes: RandomBytes = cryptoBytes): string {
  return randomString(size, alphabet, bytes);
}

export const SETS = {
  lower: 'abcdefghijklmnopqrstuvwxyz',
  upper: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
  digits: '0123456789',
  symbols: '!#$%&*+-.:=?@^_~',
} as const;

/** Characters that read as each other in many fonts. */
export const LOOKALIKES = 'Il1O0o';

export interface CharsetOptions {
  lower: boolean;
  upper: boolean;
  digits: boolean;
  symbols: boolean;
  noLookalikes?: boolean;
  /** More characters to allow, e.g. a space or accented letters. */
  extra?: string;
  /** Characters to leave out, e.g. ones a system will not accept. */
  exclude?: string;
}

/** The chosen sets as one alphabet, each character once, in a stable order. */
export function buildAlphabet(o: CharsetOptions): string {
  let chars = '';
  if (o.lower) chars += SETS.lower;
  if (o.upper) chars += SETS.upper;
  if (o.digits) chars += SETS.digits;
  if (o.symbols) chars += SETS.symbols;
  chars += o.extra ?? '';
  const drop = new Set([...(o.exclude ?? ''), ...(o.noLookalikes ? LOOKALIKES : '')]);
  return [...new Set(chars)].filter((c) => !drop.has(c)).join('');
}

/** Bits of entropy in `length` uniform draws from `alphabetSize` characters. */
export function entropyBits(alphabetSize: number, length: number): number {
  return length * Math.log2(alphabetSize);
}

/**
 * Roughly how many IDs can be made before there is a `p` chance that two of
 * them are the same: the birthday bound, n = sqrt(2 · 2^bits · ln(1 / (1 − p))).
 */
export function idsBeforeCollision(bits: number, p: number): number {
  return Math.sqrt(2 * 2 ** bits * Math.log(1 / (1 - p)));
}

/**
 * A big count the way a person reads it: exact below a million, then "3.3
 * billion", then powers of ten once the words run out of meaning.
 */
export function roughCount(n: number): string {
  if (n < 1e6) return Math.round(n).toLocaleString('en');
  const words: [number, string][] = [[1e12, 'trillion'], [1e9, 'billion'], [1e6, 'million']];
  if (n < 1e15) {
    const [scale, word] = words.find(([s]) => n >= s)!;
    return `${Number((n / scale).toPrecision(2))} ${word}`;
  }
  const exp = Math.floor(Math.log10(n));
  return `${Number((n / 10 ** exp).toPrecision(2))} × 10^${exp}`;
}

export type SecretEncoding = 'hex' | 'base64' | 'base64url';

/** `byteLength` random bytes, written out. What an API key or a signing secret usually is. */
export function secret(byteLength: number, encoding: SecretEncoding, bytes: RandomBytes = cryptoBytes): string {
  const b = bytes(byteLength);
  if (encoding === 'hex') return Array.from(b, (x) => x.toString(16).padStart(2, '0')).join('');
  const b64 = btoa(String.fromCharCode(...b));
  return encoding === 'base64' ? b64 : b64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
