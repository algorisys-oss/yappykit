/**
 * The pure parts of the hex viewer: laying bytes out in rows, reading numbers
 * out of them, and searching a file a slice at a time so a large file is never
 * read into memory whole.
 */

export const BYTES_PER_ROW = 16;

export interface HexRow {
  offset: number;
  label: string;
  hex: string[];
  ascii: string;
}

/** 8 hex digits cover 4 GB; anything bigger gets a wider column rather than a wrong one. */
export function offsetDigits(fileSize: number): number {
  return Math.max(8, Math.ceil(Math.log2(Math.max(fileSize, 1) + 1) / 4 / 2) * 2);
}

const printable = (b: number) => (b >= 0x20 && b < 0x7f ? String.fromCharCode(b) : '.');

export function formatRows(bytes: Uint8Array, baseOffset: number, digits: number): HexRow[] {
  const rows: HexRow[] = [];
  for (let i = 0; i < bytes.length; i += BYTES_PER_ROW) {
    const row = bytes.subarray(i, i + BYTES_PER_ROW);
    const offset = baseOffset + i;
    rows.push({
      offset,
      label: offset.toString(16).padStart(digits, '0'),
      hex: Array.from(row, (b) => b.toString(16).padStart(2, '0')),
      ascii: Array.from(row, printable).join(''),
    });
  }
  return rows;
}

export interface Inspected {
  binary: string;
  int8: number;
  uint8: number;
  int16: number | null;
  uint16: number | null;
  int32: number | null;
  uint32: number | null;
  int64: string | null;
  uint64: string | null;
  float32: number | null;
  float64: number | null;
}

/** Every common number type read from the start of `bytes` (up to 8 of them). */
export function inspectBytes(bytes: Uint8Array, littleEndian: boolean): Inspected {
  const v = new DataView(bytes.buffer, bytes.byteOffset, Math.min(bytes.length, 8));
  const n = v.byteLength;
  const at = <T>(size: number, read: () => T): T | null => (n >= size ? read() : null);
  return {
    binary: (bytes[0] ?? 0).toString(2).padStart(8, '0'),
    int8: v.getInt8(0),
    uint8: v.getUint8(0),
    int16: at(2, () => v.getInt16(0, littleEndian)),
    uint16: at(2, () => v.getUint16(0, littleEndian)),
    int32: at(4, () => v.getInt32(0, littleEndian)),
    uint32: at(4, () => v.getUint32(0, littleEndian)),
    int64: at(8, () => v.getBigInt64(0, littleEndian).toString()),
    uint64: at(8, () => v.getBigUint64(0, littleEndian).toString()),
    float32: at(4, () => v.getFloat32(0, littleEndian)),
    float64: at(8, () => v.getFloat64(0, littleEndian)),
  };
}

export class NeedleError extends Error {}

export function parseNeedle(input: string, mode: 'hex' | 'text'): Uint8Array {
  if (input === '') throw new NeedleError('Type something to search for.');
  if (mode === 'text') return new TextEncoder().encode(input);
  const cleaned = input.replace(/0x/gi, '').replace(/[\s,:;-]/g, '');
  const bad = /[^0-9a-fA-F]/.exec(cleaned);
  if (bad) throw new NeedleError(`"${bad[0]}" is not a hex digit (0 to 9, a to f).`);
  if (cleaned.length === 0) throw new NeedleError('Type something to search for.');
  if (cleaned.length % 2) throw new NeedleError('Each byte takes two hex digits; one is missing.');
  return Uint8Array.from(cleaned.match(/../g)!, (h) => parseInt(h, 16));
}

/** "4096" is decimal and "0x1000" is hex; digits with a to f in them can only be hex, so they are read as hex. */
export function parseOffset(input: string): number | null {
  const s = input.trim();
  let n: number;
  if (/^0x[0-9a-f]+$/i.test(s)) n = parseInt(s.slice(2), 16);
  else if (/^\d+$/.test(s)) n = parseInt(s, 10);
  else if (/^[0-9a-f]+$/i.test(s)) n = parseInt(s, 16);
  else return null;
  return Number.isSafeInteger(n) ? n : null;
}

export function findBytes(hay: Uint8Array, needle: Uint8Array, from: number): number {
  const first = needle[0]!;
  const last = hay.length - needle.length;
  let i = hay.indexOf(first, from);
  while (i !== -1 && i <= last) {
    let j = 1;
    while (j < needle.length && hay[i + j] === needle[j]) j++;
    if (j === needle.length) return i;
    i = hay.indexOf(first, i + 1);
  }
  return -1;
}

export interface SearchOptions {
  chunkSize?: number;
  signal?: AbortSignal;
  onProgress?: (fraction: number) => void;
}

/**
 * The next match at or after `start`, wrapping round to the beginning. Reads
 * one chunk at a time, overlapping each by one byte less than the needle so a
 * match across a chunk boundary is still found.
 */
export async function searchBlob(
  blob: Blob,
  needle: Uint8Array,
  start: number,
  opts: SearchOptions = {},
): Promise<{ offset: number; wrapped: boolean } | null> {
  const chunk = opts.chunkSize ?? 1 << 20;
  const size = blob.size;
  const total = Math.max(size, 1);
  let scanned = 0;

  async function scan(from: number, to: number): Promise<number> {
    for (let pos = from; pos < to; pos += chunk) {
      if (opts.signal?.aborted) throw new DOMException('Search stopped', 'AbortError');
      const end = Math.min(pos + chunk + needle.length - 1, size);
      const buf = new Uint8Array(await blob.slice(pos, end).arrayBuffer());
      const i = findBytes(buf, needle, 0);
      scanned += Math.min(chunk, to - pos);
      opts.onProgress?.(Math.min(1, scanned / total));
      if (i !== -1 && pos + i < to) return pos + i;
    }
    return -1;
  }

  const from = Math.min(Math.max(start, 0), size);
  const ahead = await scan(from, size);
  if (ahead !== -1) return { offset: ahead, wrapped: false };
  const behind = await scan(0, from);
  if (behind !== -1) return { offset: behind, wrapped: true };
  opts.onProgress?.(1);
  return null;
}
