import { sniff } from '../inspect/sniff';
import { ITERATIONS, MAX_ITERATIONS } from './text-cipher';

/**
 * Password-based file encryption, through WebCrypto only.
 *
 * The key is made the way Encrypt Text makes it (./text-cipher): PBKDF2-HMAC-
 * SHA-256 over the password with a 16-byte random salt, 600,000 rounds by
 * default, giving an AES-256-GCM key. A file is too big to seal in one GCM
 * call without holding it all in memory twice, so it is sealed in chunks.
 *
 * THE FORMAT. A 40-byte header, then the chunks.
 *
 *   offset  size  field
 *   0       6     "ykencf" in ASCII: the magic that says the file is ours
 *   6       1     format version, 1
 *   7       1     reserved, 0
 *   8       4     PBKDF2 iterations, unsigned big-endian
 *   12      4     plaintext bytes per chunk, unsigned big-endian (1 MiB here)
 *   16      16    PBKDF2 salt
 *   32      8     nonce prefix, random per file
 *
 * Chunk i is the next chunkSize bytes of the file (fewer for the last one, and
 * zero for an empty file, which is still one chunk) sealed with AES-256-GCM:
 * the ciphertext followed by its 16-byte tag. Its 12-byte IV is the nonce
 * prefix followed by i as an unsigned 32-bit big-endian number. Its additional
 * data is the whole 40-byte header, then i in the same 4 bytes, then one byte:
 * 1 for the last chunk, 0 for the others.
 *
 * Binding the header means an edited header fails like a wrong password.
 * Binding i means chunks cannot be reordered, and the last-chunk byte means a
 * file cut short at a chunk boundary fails instead of opening as a shorter
 * file. Every chunk but the last is exactly chunkSize + 16 bytes, so the reader
 * finds the boundaries from the file's length alone.
 *
 * Nothing is handed back unless every tag matched: a damaged file gives an
 * error, never a partly decrypted file.
 */

export const HEADER_BYTES = 40;
export const CHUNK_BYTES = 1024 * 1024;
/**
 * The result is built in memory as one Blob, so the file is capped well inside
 * what a browser tab holds. The input is read a chunk at a time and never held whole.
 */
export const MAX_FILE_BYTES = 2 * 1024 ** 3;

const MAGIC = 'ykencf';
const VERSION = 1;
const TAG_BYTES = 16;
const SALT_BYTES = 16;
const PREFIX_BYTES = 8;
const MIN_CHUNK = 1024;
const MAX_CHUNK = 64 * 1024 * 1024;

export class FileCipherError extends Error {
  override name = 'FileCipherError';
}

export interface FileHeader {
  iterations: number;
  chunkSize: number;
  salt: Uint8Array<ArrayBuffer>;
  noncePrefix: Uint8Array<ArrayBuffer>;
  /** The 40 header bytes, as bound into every chunk. */
  raw: Uint8Array<ArrayBuffer>;
}

const ascii = (b: Uint8Array, at: number, n: number) => String.fromCharCode(...b.subarray(at, at + n));

/** Whether the bytes start with this format's magic, whatever the version. */
export function isEncryptedFile(head: Uint8Array): boolean {
  return head.length >= MAGIC.length && ascii(head, 0, MAGIC.length) === MAGIC;
}

export function readHeader(head: Uint8Array): FileHeader {
  if (!isEncryptedFile(head)) {
    // The text tool's output saved as a .txt is the likeliest wrong file to land here.
    if (/^ykenc\d+\./.test(ascii(head, 0, 12))) {
      throw new FileCipherError('This is text from Encrypt Text, not an encrypted file. Paste its contents into Encrypt Text to open it.');
    }
    throw new FileCipherError('This is not a file encrypted with Encrypt File. Those start with the bytes "ykencf", and this one does not.');
  }
  if (head[6] !== VERSION) {
    throw new FileCipherError(`This file was encrypted with format version ${head[6]}, which this page does not know.`);
  }
  if (head.length < HEADER_BYTES) throw new FileCipherError('This encrypted file is incomplete: it ends inside its header.');
  const view = new DataView(head.buffer, head.byteOffset, HEADER_BYTES);
  const iterations = view.getUint32(8);
  const chunkSize = view.getUint32(12);
  if (iterations < 1 || iterations > MAX_ITERATIONS) {
    throw new FileCipherError(`The header asks for ${iterations.toLocaleString('en')} iterations, which is not a count this page will run (1 to ${MAX_ITERATIONS.toLocaleString('en')}).`);
  }
  if (chunkSize < MIN_CHUNK || chunkSize > MAX_CHUNK) {
    throw new FileCipherError(`The header gives a chunk size of ${chunkSize.toLocaleString('en')} bytes, which this format never uses. The file is damaged.`);
  }
  const raw = new Uint8Array(head.subarray(0, HEADER_BYTES));
  return {
    iterations,
    chunkSize,
    salt: raw.slice(16, 16 + SALT_BYTES),
    noncePrefix: raw.slice(32, 32 + PREFIX_BYTES),
    raw,
  };
}

async function deriveKey(password: string, salt: Uint8Array<ArrayBuffer>, iterations: number): Promise<CryptoKey> {
  const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey(
    { name: 'PBKDF2', hash: 'SHA-256', salt, iterations },
    base,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt'],
  );
}

function chunkParams(h: FileHeader, index: number, last: boolean) {
  const iv = new Uint8Array(12);
  iv.set(h.noncePrefix);
  new DataView(iv.buffer).setUint32(8, index);
  const aad = new Uint8Array(HEADER_BYTES + 5);
  aad.set(h.raw);
  new DataView(aad.buffer).setUint32(HEADER_BYTES, index);
  aad[HEADER_BYTES + 4] = last ? 1 : 0;
  return { name: 'AES-GCM', iv, additionalData: aad };
}

const gb = (n: number) => `${(n / 1024 ** 3).toFixed(n % 1024 ** 3 ? 1 : 0)} GB`;

function tooBig(size: number): FileCipherError {
  return new FileCipherError(
    `This file is ${gb(size)}. This page encrypts files up to ${gb(MAX_FILE_BYTES)}, because the result is held in the browser's memory. For bigger files, use a desktop tool such as 7-Zip or age.`,
  );
}

export interface EncryptFileOptions {
  iterations?: number;
  chunkSize?: number;
  onProgress?: (fraction: number) => void;
  /** Fixed salt and nonce prefix, for tests only. Reusing them under one password breaks GCM. */
  salt?: Uint8Array<ArrayBuffer>;
  noncePrefix?: Uint8Array<ArrayBuffer>;
}

export async function encryptBlob(file: Blob, password: string, o: EncryptFileOptions = {}): Promise<Blob> {
  if (password === '') throw new FileCipherError('Choose a password.');
  if (file.size > MAX_FILE_BYTES) throw tooBig(file.size);
  const iterations = o.iterations ?? ITERATIONS;
  const chunkSize = o.chunkSize ?? CHUNK_BYTES;
  const raw = new Uint8Array(HEADER_BYTES);
  raw.set(new TextEncoder().encode(MAGIC));
  raw[6] = VERSION;
  const view = new DataView(raw.buffer);
  view.setUint32(8, iterations);
  view.setUint32(12, chunkSize);
  raw.set(o.salt ?? crypto.getRandomValues(new Uint8Array(SALT_BYTES)), 16);
  raw.set(o.noncePrefix ?? crypto.getRandomValues(new Uint8Array(PREFIX_BYTES)), 32);
  const h = readHeader(raw);

  o.onProgress?.(0);
  const key = await deriveKey(password, h.salt, iterations);
  const count = Math.max(1, Math.ceil(file.size / chunkSize));
  const parts: BlobPart[] = [raw];
  for (let i = 0; i < count; i++) {
    const plain = await file.slice(i * chunkSize, (i + 1) * chunkSize).arrayBuffer();
    parts.push(await crypto.subtle.encrypt(chunkParams(h, i, i === count - 1), key, plain));
    o.onProgress?.((i + 1) / count);
  }
  return new Blob(parts, { type: 'application/octet-stream' });
}

export async function decryptBlob(file: Blob, password: string, onProgress?: (fraction: number) => void): Promise<Blob> {
  const h = readHeader(new Uint8Array(await file.slice(0, HEADER_BYTES).arrayBuffer()));
  if (password === '') throw new FileCipherError('Type the password it was encrypted with.');
  const body = file.size - HEADER_BYTES;
  const sealed = h.chunkSize + TAG_BYTES;
  const count = Math.max(1, Math.ceil(body / sealed));
  const lastLength = body - (count - 1) * sealed;
  if (lastLength < TAG_BYTES) {
    throw new FileCipherError('This encrypted file is incomplete: it ends part of the way through a chunk. Nothing was decrypted.');
  }
  if (body - count * TAG_BYTES > MAX_FILE_BYTES) throw tooBig(body - count * TAG_BYTES);

  onProgress?.(0);
  const key = await deriveKey(password, h.salt, h.iterations);
  const parts: BlobPart[] = [];
  for (let i = 0; i < count; i++) {
    const start = HEADER_BYTES + i * sealed;
    const chunk = await file.slice(start, start + sealed).arrayBuffer();
    try {
      parts.push(await crypto.subtle.decrypt(chunkParams(h, i, i === count - 1), key, chunk));
    } catch {
      // GCM cannot tell a wrong key from changed bytes, but once chunk 0 has
      // opened the key is right, so a later failure can only be damage.
      throw new FileCipherError(
        i === 0
          ? 'Wrong password, or the file was changed after it was encrypted. Nothing was decrypted.'
          : `The password is right, but the file is damaged or incomplete: part ${i + 1} of ${count} failed its check. Nothing was decrypted.`,
      );
    }
    onProgress?.((i + 1) / count);
  }
  return new Blob(parts);
}

/** The name an encrypted copy is saved under. */
export function encryptedName(name: string): string {
  return `${name || 'file'}.enc`;
}

/**
 * The name a decrypted file is saved under: the encrypted name without .enc.
 * The format does not store the original name, so when a rename lost the
 * extension the file's first bytes put a known one back.
 */
export function decryptedName(name: string, head: Uint8Array | null): string {
  const base = name.replace(/\.enc$/i, '') || 'decrypted';
  if (/\.[A-Za-z0-9]{1,8}$/.test(base)) return base;
  const format = head ? sniff(head) : null;
  return `${base}.${format ? format.ext : 'decrypted'}`;
}
