/**
 * Reading and unpacking a ZIP in the tab.
 *
 * core/inspect/zip-read.ts lists names and sizes for the file inspector; a
 * browser and extractor also need each entry's method, date, CRC and where
 * its data starts, so the central directory is read again here in full.
 *
 * Everything goes through a ByteSource, which reads one range at a time. For a
 * picked file that is Blob.slice, so listing a 2 GB archive reads its last few
 * kilobytes and the directory, not the whole file.
 *
 * Unpacking covers the two methods nearly every ZIP uses: stored, and deflate
 * through the browser's own DecompressionStream('deflate-raw'). Both are
 * checked against the CRC the archive records.
 *
 * Two defences, because an archive is a file from a stranger:
 *   - zip-slip: a name such as ../../etc/passwd or C:/Windows/x.dll would be
 *     written outside the chosen folder by a careless extractor. Such entries
 *     are marked unsafe and never written.
 *   - zip bombs: a few kilobytes can declare, or simply produce, gigabytes.
 *     The declared size is checked against a limit before starting, and the
 *     inflater stops the moment the output passes the declared size, because
 *     a lying header is how the nastier bombs work.
 */
import { crc32 } from './zip';
import { describeZip, type ZipDescription } from '../inspect/zip-read';

export class ZipError extends Error {}

export interface ByteSource {
  size: number;
  read(offset: number, length: number): Promise<Uint8Array>;
}

export function bytesSource(bytes: Uint8Array): ByteSource {
  return { size: bytes.length, read: async (o, n) => bytes.subarray(o, o + n) };
}

export function blobSource(blob: Blob): ByteSource {
  return { size: blob.size, read: async (o, n) => new Uint8Array(await blob.slice(o, o + n).arrayBuffer()) };
}

export interface ArchiveEntry {
  index: number;
  name: string;
  isDir: boolean;
  method: number;
  methodName: string;
  /** Stored or deflate, not encrypted: something this tool can unpack. */
  supported: boolean;
  encrypted: boolean;
  compressedBytes: number;
  sizeBytes: number;
  crc: number;
  /** The DOS timestamp as written, "YYYY-MM-DD HH:MM". ZIP stores no time zone. */
  modified: string;
  localOffset: number;
  /** Why writing this name to disk would be unsafe, or null. */
  unsafe: string | null;
}

export interface ArchiveListing {
  entries: ArchiveEntry[];
  fileCount: number;
  totalBytes: number;
  totalCompressed: number;
  kind: ZipDescription['kind'];
}

/**
 * The most a single extraction may produce. A tab holds what it unpacks in
 * memory, and past about a gigabyte phones and many laptops kill the tab.
 */
export const EXTRACT_LIMIT = 1024 * 1024 * 1024;

const LOCAL_SIG = 0x04034b50;
const CENTRAL_SIG = 0x02014b50;
const EOCD_SIG = 0x06054b50;
const ZIP64_LOCATOR_SIG = 0x07064b50;
const EOCD_MIN = 22;
const MAX_COMMENT = 0xffff;

const METHODS: Record<number, string> = {
  0: 'Stored',
  8: 'Deflate',
  9: 'Deflate64',
  12: 'BZIP2',
  14: 'LZMA',
  93: 'Zstandard',
  95: 'XZ',
  98: 'PPMd',
  99: 'AES encrypted',
};

const ZIP64_MESSAGE =
  'This is a ZIP64 archive (over 4 GB, or over 65,535 entries). This tool reads ordinary ZIPs only; use 7-Zip or your system’s unzip for this one.';

const pad = (n: number) => String(n).padStart(2, '0');

function dosDate(date: number, time: number): string {
  if (date === 0) return '';
  const y = (date >>> 9) + 1980;
  const mo = (date >>> 5) & 15;
  const d = date & 31;
  return `${y}-${pad(mo)}-${pad(d)} ${pad(time >>> 11)}:${pad((time >>> 5) & 63)}`;
}

/** Why a name must not be written to disk as is, or null when it is an ordinary relative path. */
export function unsafePathReason(name: string): string | null {
  const path = name.replace(/\\/g, '/');
  if (path.startsWith('/')) return 'It starts at the root of the drive, so it would land outside the folder you chose.';
  if (/^[A-Za-z]:/.test(path)) return 'It names a drive letter, so it would land outside the folder you chose.';
  if (path.split('/').some((s) => s === '..')) return 'It uses .. to climb out of the folder you chose (a "zip-slip" path).';
  // eslint-disable-next-line no-control-regex
  if (/[\u0000-\u001f]/.test(path)) return 'It contains control characters, which no real file name has.';
  return null;
}

export async function listArchive(src: ByteSource): Promise<ArchiveListing> {
  if (src.size < EOCD_MIN) throw new ZipError('This file is too small to be a ZIP archive.');
  const tailStart = Math.max(0, src.size - EOCD_MIN - MAX_COMMENT);
  const tail = await src.read(tailStart, src.size - tailStart);
  const tv = new DataView(tail.buffer, tail.byteOffset, tail.byteLength);
  let eocd = -1;
  for (let at = tail.length - EOCD_MIN; at >= 0; at--) {
    if (tv.getUint32(at, true) === EOCD_SIG) {
      eocd = at;
      break;
    }
  }
  if (eocd < 0) throw new ZipError('This is not a ZIP archive, or it is cut short: its table of contents is missing.');
  if (eocd >= 20 && tv.getUint32(eocd - 20, true) === ZIP64_LOCATOR_SIG) throw new ZipError(ZIP64_MESSAGE);

  const count = tv.getUint16(eocd + 10, true);
  const cdSize = tv.getUint32(eocd + 12, true);
  const cdOffset = tv.getUint32(eocd + 16, true);
  if (count === 0xffff || cdOffset === 0xffffffff) throw new ZipError(ZIP64_MESSAGE);
  if (cdOffset + cdSize > tailStart + eocd) throw new ZipError('This ZIP is damaged: its table of contents points past the end of the file.');

  const cd = await src.read(cdOffset, cdSize);
  const v = new DataView(cd.buffer, cd.byteOffset, cd.byteLength);
  const entries: ArchiveEntry[] = [];
  let at = 0;
  for (let i = 0; i < count; i++) {
    if (at + 46 > cd.length || v.getUint32(at, true) !== CENTRAL_SIG) {
      throw new ZipError('This ZIP is damaged: its table of contents ends early.');
    }
    const flags = v.getUint16(at + 8, true);
    const method = v.getUint16(at + 10, true);
    const time = v.getUint16(at + 12, true);
    const date = v.getUint16(at + 14, true);
    const crc = v.getUint32(at + 16, true);
    const compressedBytes = v.getUint32(at + 20, true);
    const sizeBytes = v.getUint32(at + 24, true);
    const nameLength = v.getUint16(at + 28, true);
    const extraLength = v.getUint16(at + 30, true);
    const commentLength = v.getUint16(at + 32, true);
    const localOffset = v.getUint32(at + 42, true);
    if (compressedBytes === 0xffffffff || sizeBytes === 0xffffffff || localOffset === 0xffffffff) {
      throw new ZipError(ZIP64_MESSAGE);
    }
    // Unflagged names are CP437, which agrees with UTF-8 on ASCII: every name worth reading.
    const name = new TextDecoder().decode(cd.subarray(at + 46, at + 46 + nameLength));
    const encrypted = (flags & 1) === 1 || method === 99;
    const isDir = name.endsWith('/') || name.endsWith('\\');
    entries.push({
      index: i,
      name,
      isDir,
      method,
      methodName: METHODS[method] ?? `Method ${method}`,
      supported: !encrypted && (method === 0 || method === 8),
      encrypted,
      compressedBytes,
      sizeBytes,
      crc,
      modified: dosDate(date, time),
      localOffset,
      unsafe: unsafePathReason(name),
    });
    at += 46 + nameLength + extraLength + commentLength;
  }

  const files = entries.filter((e) => !e.isDir);
  return {
    entries,
    fileCount: files.length,
    totalBytes: files.reduce((n, e) => n + e.sizeBytes, 0),
    totalCompressed: files.reduce((n, e) => n + e.compressedBytes, 0),
    kind: describeZip(entries).kind,
  };
}

/** Percent smaller packed than unpacked; 0 for an empty or stored entry. */
export function savedPercent(sizeBytes: number, compressedBytes: number): number {
  if (sizeBytes <= 0) return 0;
  return Math.max(0, Math.round((1 - compressedBytes / sizeBytes) * 100));
}

const fmtSize = (n: number) =>
  n < 1024 * 1024 ? `${(n / 1024).toFixed(1)} KB` : n < 1024 ** 3 ? `${(n / 1024 ** 2).toFixed(1)} MB` : `${(n / 1024 ** 3).toFixed(2)} GB`;

/**
 * Inflate raw deflate data, stopping at `max` bytes. With `truncate` the first
 * `max` bytes come back (a preview); without it, passing `max` is an error.
 */
export async function inflateRaw(data: Uint8Array, max: number, truncate: boolean): Promise<Uint8Array> {
  if (typeof DecompressionStream === 'undefined') {
    throw new ZipError('This browser cannot unpack compressed (deflate) entries: it has no DecompressionStream. Stored entries still work; for the rest, try a current Chrome, Firefox, Safari or Edge.');
  }
  const ds = new DecompressionStream('deflate-raw');
  const writer = ds.writable.getWriter();
  // Rejections surface on the reader; these only stop them being reported twice.
  writer.write(data as BufferSource).catch(() => {});
  writer.close().catch(() => {});
  const reader = ds.readable.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      if (total + value.length > max) {
        void reader.cancel().catch(() => {});
        if (!truncate) throw new ZipError('overflow');
        chunks.push(value.subarray(0, max - total));
        total = max;
        break;
      }
      chunks.push(value);
      total += value.length;
    }
  } catch (err) {
    if (err instanceof ZipError) throw err;
    throw new ZipError('This entry is damaged: its compressed data could not be unpacked.');
  }
  const out = new Uint8Array(total);
  let at = 0;
  for (const c of chunks) {
    out.set(c, at);
    at += c.length;
  }
  return out;
}

/**
 * The bytes of one entry. `limit` caps what may be produced (EXTRACT_LIMIT by
 * default); with `truncate`, the first `limit` bytes come back instead and the
 * CRC is not checked, which is what a preview wants.
 */
export async function extractEntry(
  src: ByteSource,
  entry: ArchiveEntry,
  opts: { limit?: number; truncate?: boolean } = {},
): Promise<Uint8Array> {
  const limit = opts.limit ?? EXTRACT_LIMIT;
  const truncate = opts.truncate === true;
  if (entry.encrypted) throw new ZipError(`${entry.name} is protected with a password. This tool does not unpack encrypted entries.`);
  if (!entry.supported) {
    throw new ZipError(`${entry.name} is packed with ${entry.methodName}, which this tool cannot unpack. Only Stored and Deflate are supported; 7-Zip reads the others.`);
  }
  if (!truncate && entry.sizeBytes > limit) {
    throw new ZipError(`${entry.name} unpacks to ${fmtSize(entry.sizeBytes)}, over this tool’s ${fmtSize(limit)} limit. A tab holds what it unpacks in memory, so larger entries need a desktop unzip tool.`);
  }

  const head = await src.read(entry.localOffset, 30);
  const hv = new DataView(head.buffer, head.byteOffset, head.byteLength);
  if (head.length < 30 || hv.getUint32(0, true) !== LOCAL_SIG) {
    throw new ZipError(`${entry.name} is damaged: its data is not where the table of contents says.`);
  }
  const start = entry.localOffset + 30 + hv.getUint16(26, true) + hv.getUint16(28, true);
  const packed = await src.read(start, entry.compressedBytes);
  if (packed.length < entry.compressedBytes) throw new ZipError(`${entry.name} is damaged: the file ends before its data does.`);

  let out: Uint8Array;
  if (entry.method === 0) {
    out = truncate ? packed.subarray(0, Math.min(limit, packed.length)) : packed;
  } else {
    // Never more than the archive declared: a bomb that lies about its size stops here.
    const max = truncate ? limit : entry.sizeBytes;
    try {
      out = await inflateRaw(packed, max, truncate);
    } catch (err) {
      if (err instanceof ZipError && err.message === 'overflow') {
        throw new ZipError(`${entry.name} unpacks to more than the archive says (${fmtSize(entry.sizeBytes)}). That is how zip bombs work, so it was stopped.`);
      }
      throw err;
    }
  }
  if (truncate) return out;
  if (out.length !== entry.sizeBytes || crc32(out) !== entry.crc) {
    throw new ZipError(`${entry.name} is damaged: what came out does not match the checksum the archive recorded.`);
  }
  return out;
}

export interface ExtractPlan {
  files: ArchiveEntry[];
  skipped: { entry: ArchiveEntry; reason: string }[];
  totalBytes: number;
  overLimit: boolean;
}

/** What "extract all" would write, what it would skip and why, and whether it fits the limit. */
export function planExtractAll(entries: readonly ArchiveEntry[], limit = EXTRACT_LIMIT): ExtractPlan {
  const files: ArchiveEntry[] = [];
  const skipped: ExtractPlan['skipped'] = [];
  for (const e of entries) {
    if (e.isDir) continue;
    if (e.unsafe) skipped.push({ entry: e, reason: e.unsafe });
    else if (e.encrypted) skipped.push({ entry: e, reason: 'Protected with a password.' });
    else if (!e.supported) skipped.push({ entry: e, reason: `Packed with ${e.methodName}, which this tool cannot unpack.` });
    else files.push(e);
  }
  const totalBytes = files.reduce((n, e) => n + e.sizeBytes, 0);
  return { files, skipped, totalBytes, overLimit: totalBytes > limit };
}

const TEXT_EXT = new Set([
  'txt', 'md', 'markdown', 'csv', 'tsv', 'json', 'xml', 'html', 'htm', 'css', 'js', 'mjs', 'ts', 'tsx', 'jsx', 'py',
  'rb', 'go', 'rs', 'java', 'c', 'h', 'cpp', 'hpp', 'cs', 'php', 'sh', 'yml', 'yaml', 'toml', 'ini', 'cfg', 'conf',
  'log', 'sql', 'svg', 'rtf', 'tex', 'srt', 'vtt', 'env', 'gitignore', 'properties', 'kt', 'swift', 'lua', 'r',
]);
const IMAGE_EXT = new Set(['png', 'jpg', 'jpeg', 'gif', 'webp', 'avif', 'bmp', 'ico']);

/** How an entry can be previewed, judged by its extension: as text, as an image, or not at all. */
export function previewKind(name: string): 'text' | 'image' | null {
  const base = name.slice(name.lastIndexOf('/') + 1);
  const dot = base.lastIndexOf('.');
  const ext = (dot < 0 ? base : base.slice(dot + 1)).toLowerCase();
  if (IMAGE_EXT.has(ext)) return 'image';
  if (TEXT_EXT.has(ext) || /^(readme|license|licence|makefile|dockerfile)$/i.test(base)) return 'text';
  return null;
}

/** One request to the unzip worker: list the archive, or unpack some of its entries. */
export type UnzipJob =
  | { op: 'list'; file: Blob }
  | { op: 'extract'; file: Blob; entries: ArchiveEntry[]; limit?: number; truncate?: boolean };

/** What the worker runs, and what the page runs itself where there are no workers. */
export async function runUnzipJob(job: UnzipJob): Promise<ArchiveListing | Uint8Array[]> {
  const src = blobSource(job.file);
  if (job.op === 'list') return listArchive(src);
  const out: Uint8Array[] = [];
  for (const e of job.entries) out.push(await extractEntry(src, e, { limit: job.limit, truncate: job.truncate }));
  return out;
}
