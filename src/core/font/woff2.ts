/**
 * Reading tables out of a WOFF2 file.
 *
 * ./sfnt refuses WOFF2 because its tables are one Brotli stream, and no
 * browser shipped a Brotli decoder to script for years. Some now accept
 * 'brotli' in DecompressionStream; where one does, the font inspector passes
 * it in here and gets the same tables a TTF would give. Where none does, the
 * caller says so and shows only what the browser itself can render.
 *
 * Only untransformed tables are readable. WOFF2 may rewrite glyf, loca and
 * hmtx into a smaller form, and undoing that is a project of its own; none of
 * the tables the inspector reads (name, cmap, OS/2, head, post, hhea, maxp,
 * fvar, GSUB, GPOS) can be transformed, so reading them needs none of it.
 */
import { FontFormatError, type FontResource } from './sfnt';

export type Decompress = (bytes: Uint8Array) => Promise<Uint8Array>;

/** The table tags a WOFF2 directory can name with a 6-bit index, in spec order. */
const KNOWN_TAGS = [
  'cmap', 'head', 'hhea', 'hmtx', 'maxp', 'name', 'OS/2', 'post', 'cvt ', 'fpgm', 'glyf', 'loca', 'prep', 'CFF ',
  'VORG', 'EBDT', 'EBLC', 'gasp', 'hdmx', 'kern', 'LTSH', 'PCLT', 'VDMX', 'vhea', 'vmtx', 'BASE', 'GDEF', 'GPOS',
  'GSUB', 'EBSC', 'JSTF', 'MATH', 'CBDT', 'CBLC', 'COLR', 'CPAL', 'SVG ', 'sbix', 'acnt', 'avar', 'bdat', 'bloc',
  'bsln', 'cvar', 'fdsc', 'feat', 'fmtx', 'fvar', 'gvar', 'hsty', 'just', 'lcar', 'mort', 'morx', 'opbd', 'prop',
  'trak', 'Zapf', 'Silf', 'Glat', 'Gloc', 'Feat', 'Sill',
];

export function readBase128(b: Uint8Array, at: number): { value: number; next: number } {
  let value = 0;
  for (let i = 0; i < 5; i++) {
    const byte = b[at + i];
    if (byte === undefined) throw new FontFormatError('damaged');
    // A leading zero byte would let one number be written several ways.
    if (i === 0 && byte === 0x80) throw new FontFormatError('damaged');
    value = value * 128 + (byte & 0x7f);
    if ((byte & 0x80) === 0) return { value, next: at + i + 1 };
  }
  throw new FontFormatError('damaged');
}

export async function openWoff2(bytes: Uint8Array, decompress: Decompress): Promise<FontResource & { tags: string[] }> {
  if (bytes.length < 48) throw new FontFormatError('damaged');
  const v = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  if (v.getUint32(0) !== 0x774f4632) throw new FontFormatError('unknown');
  // A collection adds a second directory mapping tables to fonts; the
  // inspector would need a face picker for it, and such files are rare.
  if (v.getUint32(4) === 0x74746366) throw new FontFormatError('woff2');
  const numTables = v.getUint16(12);
  const compressedLength = v.getUint32(20);

  let at = 48;
  const entries: { tag: string; length: number; readable: boolean }[] = [];
  for (let i = 0; i < numTables; i++) {
    const flags = bytes[at++];
    if (flags === undefined) throw new FontFormatError('damaged');
    let tag: string;
    if ((flags & 0x3f) === 63) {
      if (at + 4 > bytes.length) throw new FontFormatError('damaged');
      tag = String.fromCharCode(bytes[at]!, bytes[at + 1]!, bytes[at + 2]!, bytes[at + 3]!);
      at += 4;
    } else tag = KNOWN_TAGS[flags & 0x3f]!;
    const version = flags >> 6;
    const orig = readBase128(bytes, at);
    at = orig.next;
    // glyf and loca are transformed unless version is 3; every other table
    // only when version is not 0.
    const transformed = tag === 'glyf' || tag === 'loca' ? version !== 3 : version !== 0;
    let length = orig.value;
    if (transformed) {
      const t = readBase128(bytes, at);
      at = t.next;
      length = t.value;
    }
    entries.push({ tag, length, readable: !transformed });
  }

  if (at + compressedLength > bytes.length) throw new FontFormatError('damaged');
  let stream: Uint8Array;
  try {
    stream = await decompress(bytes.subarray(at, at + compressedLength));
  } catch {
    throw new FontFormatError('damaged');
  }

  const tables = new Map<string, Uint8Array>();
  let offset = 0;
  for (const e of entries) {
    if (offset + e.length > stream.length) throw new FontFormatError('damaged');
    if (e.readable) tables.set(e.tag, stream.subarray(offset, offset + e.length));
    offset += e.length;
  }

  return {
    tags: entries.map((e) => e.tag),
    has: (tag) => entries.some((e) => e.tag === tag),
    read: async (tag) => tables.get(tag) ?? null,
  };
}

/**
 * The browser's Brotli decoder, or null where it has none. Probed by
 * constructing one: an unknown format throws, and there is no other way to ask.
 */
export function browserBrotli(): Decompress | null {
  if (typeof DecompressionStream === 'undefined') return null;
  try {
    new DecompressionStream('brotli' as CompressionFormat);
  } catch {
    return null;
  }
  return async (bytes) => {
    const stream = new Blob([bytes as BlobPart]).stream().pipeThrough(new DecompressionStream('brotli' as CompressionFormat));
    return new Uint8Array(await new Response(stream).arrayBuffer());
  };
}
