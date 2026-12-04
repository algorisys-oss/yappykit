/**
 * Message digests: SHA-1 and SHA-2 through WebCrypto, MD5 written here.
 *
 * WebCrypto has no MD5, on purpose: it has been broken for collisions since
 * 2004. It is still what many download pages publish, so checking a file
 * against one needs it. It is offered only to compare against, and labelled
 * as not secure wherever it appears.
 */

export type ShaAlgorithm = 'SHA-1' | 'SHA-256' | 'SHA-384' | 'SHA-512';
export type HashAlgorithm = 'MD5' | ShaAlgorithm;

export const SHA_ALGORITHMS: readonly ShaAlgorithm[] = ['SHA-1', 'SHA-256', 'SHA-384', 'SHA-512'];
export const HASH_ALGORITHMS: readonly HashAlgorithm[] = ['MD5', ...SHA_ALGORITHMS];

export const toHex = (b: Uint8Array): string => Array.from(b, (x) => x.toString(16).padStart(2, '0')).join('');

export function toBase64(b: Uint8Array): string {
  let s = '';
  for (let i = 0; i < b.length; i += 0x8000) s += String.fromCharCode(...b.subarray(i, i + 0x8000));
  return btoa(s);
}

/** WebCrypto wants an ArrayBuffer-backed view; a subarray of a larger buffer is copied out. */
const own = (b: Uint8Array): Uint8Array<ArrayBuffer> => new Uint8Array(b);

export async function digest(algorithm: ShaAlgorithm, data: Uint8Array): Promise<Uint8Array> {
  return new Uint8Array(await crypto.subtle.digest(algorithm, own(data)));
}

export async function digestHex(algorithm: HashAlgorithm, data: Uint8Array): Promise<string> {
  return algorithm === 'MD5' ? md5Hex(data) : toHex(await digest(algorithm, data));
}

export async function hmac(algorithm: ShaAlgorithm, key: Uint8Array, data: Uint8Array): Promise<Uint8Array> {
  // An empty HMAC key is legal (RFC 2104) but WebCrypto refuses a zero-length
  // raw key. HMAC pads the key with zeros to the block size, so one zero byte
  // gives the identical result.
  const k = await crypto.subtle.importKey(
    'raw',
    key.length ? own(key) : new Uint8Array(1),
    { name: 'HMAC', hash: algorithm },
    false,
    ['sign'],
  );
  return new Uint8Array(await crypto.subtle.sign('HMAC', k, own(data)));
}

export async function hmacHex(algorithm: ShaAlgorithm, key: Uint8Array, data: Uint8Array): Promise<string> {
  return toHex(await hmac(algorithm, key, data));
}

// MD5, RFC 1321. Incremental, so a file can be fed in chunks.

const S = [7, 12, 17, 22, 7, 12, 17, 22, 7, 12, 17, 22, 7, 12, 17, 22, 5, 9, 14, 20, 5, 9, 14, 20, 5, 9, 14, 20, 5, 9, 14, 20, 4, 11, 16, 23, 4, 11, 16, 23, 4, 11, 16, 23, 4, 11, 16, 23, 6, 10, 15, 21, 6, 10, 15, 21, 6, 10, 15, 21, 6, 10, 15, 21];
const K = Array.from({ length: 64 }, (_, i) => Math.floor(Math.abs(Math.sin(i + 1)) * 2 ** 32) >>> 0);

export class Md5 {
  private h = new Uint32Array([0x67452301, 0xefcdab89, 0x98badcfe, 0x10325476]);
  private block = new Uint8Array(64);
  private used = 0;
  private length = 0;
  private words = new Uint32Array(16);

  update(data: Uint8Array): this {
    this.length += data.length;
    let i = 0;
    if (this.used > 0) {
      const take = Math.min(64 - this.used, data.length);
      this.block.set(data.subarray(0, take), this.used);
      this.used += take;
      i = take;
      if (this.used < 64) return this;
      this.compress(this.block, 0);
      this.used = 0;
    }
    for (; i + 64 <= data.length; i += 64) this.compress(data, i);
    if (i < data.length) {
      this.block.set(data.subarray(i), 0);
      this.used = data.length - i;
    }
    return this;
  }

  digest(): Uint8Array {
    const bits = this.length * 8;
    const padLen = this.used < 56 ? 56 - this.used : 120 - this.used;
    const pad = new Uint8Array(padLen + 8);
    pad[0] = 0x80;
    // The length is 64 bits, little-endian. Split it so files past 512 MB, whose
    // bit count passes 2^32, still come out right.
    const view = new DataView(pad.buffer);
    view.setUint32(padLen, bits >>> 0, true);
    view.setUint32(padLen + 4, Math.floor(bits / 2 ** 32), true);
    this.update(pad);
    const out = new Uint8Array(16);
    const v = new DataView(out.buffer);
    for (let j = 0; j < 4; j++) v.setUint32(j * 4, this.h[j]!, true);
    return out;
  }

  private compress(b: Uint8Array, at: number) {
    const w = this.words;
    for (let j = 0; j < 16; j++) {
      const o = at + j * 4;
      w[j] = b[o]! | (b[o + 1]! << 8) | (b[o + 2]! << 16) | (b[o + 3]! << 24);
    }
    let [a, bb, c, d] = this.h as unknown as [number, number, number, number];
    for (let i = 0; i < 64; i++) {
      let f: number;
      let g: number;
      if (i < 16) {
        f = (bb & c) | (~bb & d);
        g = i;
      } else if (i < 32) {
        f = (d & bb) | (~d & c);
        g = (5 * i + 1) % 16;
      } else if (i < 48) {
        f = bb ^ c ^ d;
        g = (3 * i + 5) % 16;
      } else {
        f = c ^ (bb | ~d);
        g = (7 * i) % 16;
      }
      const t = d;
      d = c;
      c = bb;
      const x = (a + f + K[i]! + w[g]!) | 0;
      bb = (bb + ((x << S[i]!) | (x >>> (32 - S[i]!)))) | 0;
      a = t;
    }
    this.h[0] = (this.h[0]! + a) | 0;
    this.h[1] = (this.h[1]! + bb) | 0;
    this.h[2] = (this.h[2]! + c) | 0;
    this.h[3] = (this.h[3]! + d) | 0;
  }
}

export const md5Hex = (data: Uint8Array): string => toHex(new Md5().update(data).digest());

// Reading a checksum someone pasted from a download page.

const BY_HEX_LENGTH: Record<number, HashAlgorithm> = { 32: 'MD5', 40: 'SHA-1', 64: 'SHA-256', 96: 'SHA-384', 128: 'SHA-512' };
const SRI: Record<string, ShaAlgorithm> = { sha256: 'SHA-256', sha384: 'SHA-384', sha512: 'SHA-512' };

/**
 * The digest inside a pasted checksum line, and which algorithm made it.
 *
 * Takes a bare hex digest, `sha256sum` output ("<hex>  file"), the BSD form
 * ("SHA256 (file) = <hex>"), a "sha256:" prefix, or a Subresource Integrity
 * value ("sha384-<base64>"). The algorithm is read from the length, since a
 * bare digest does not say; for SRI it is named in the value itself.
 */
export function parseChecksum(input: string): { algorithm: HashAlgorithm; hex: string } | null {
  const s = input.trim();
  const sri = /^(sha256|sha384|sha512)-([A-Za-z0-9+/]+={0,2})$/.exec(s);
  if (sri) {
    try {
      const bytes = Uint8Array.from(atob(sri[2]!), (c) => c.charCodeAt(0));
      const algorithm = SRI[sri[1]!]!;
      if (BY_HEX_LENGTH[bytes.length * 2] !== algorithm) return null;
      return { algorithm, hex: toHex(bytes) };
    } catch {
      return null;
    }
  }
  const runs = s.match(/[0-9a-fA-F]+/g) ?? [];
  for (const run of runs) {
    const algorithm = BY_HEX_LENGTH[run.length];
    if (algorithm) return { algorithm, hex: run.toLowerCase() };
  }
  return null;
}

export type ChecksumVerdict =
  | { status: 'match'; algorithm: HashAlgorithm }
  | { status: 'mismatch'; algorithm: HashAlgorithm }
  | { status: 'unreadable' };

/** Check a pasted checksum against the digests computed for a file. */
export function compareChecksum(pasted: string, computed: Partial<Record<HashAlgorithm, string>>): ChecksumVerdict {
  const parsed = parseChecksum(pasted);
  if (!parsed) return { status: 'unreadable' };
  return computed[parsed.algorithm] === parsed.hex
    ? { status: 'match', algorithm: parsed.algorithm }
    : { status: 'mismatch', algorithm: parsed.algorithm };
}
