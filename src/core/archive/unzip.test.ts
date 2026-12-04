import { describe, it, expect } from 'vitest';
import { deflateRawSync } from 'node:zlib';
import { Blob as NodeBlob } from 'node:buffer';
import { zip, crc32 } from './zip';
import {
  bytesSource,
  blobSource,
  listArchive,
  extractEntry,
  unsafePathReason,
  planExtractAll,
  previewKind,
  savedPercent,
  ZipError,
  runUnzipJob,
  type ArchiveEntry,
} from './unzip';

/**
 * Archives are built by hand here, field by field, so the reader is tested
 * against the format rather than against core/archive/zip.ts alone, and so
 * the cases that writer never makes (deflate, encryption, lying sizes, zip-slip
 * names) can be made on purpose.
 */
interface Raw {
  name: string;
  data: Uint8Array;
  method?: number;
  /** Declared uncompressed size and CRC, when they should differ from the truth. */
  size?: number;
  crc?: number;
  flags?: number;
  date?: number;
  time?: number;
}

const enc = new TextEncoder();

function build(entries: Raw[], plain: Uint8Array[]): Uint8Array {
  const parts: number[] = [];
  const u16 = (v: number) => parts.push(v & 0xff, (v >>> 8) & 0xff);
  const u32 = (v: number) => parts.push(v & 0xff, (v >>> 8) & 0xff, (v >>> 16) & 0xff, (v >>> 24) & 0xff);
  const raw = (b: Uint8Array) => parts.push(...b);
  const offsets: number[] = [];
  const meta = entries.map((e, i) => ({
    name: enc.encode(e.name),
    method: e.method ?? 0,
    size: e.size ?? plain[i]!.length,
    crc: e.crc ?? crc32(plain[i]!),
    flags: (e.flags ?? 0) | 0x0800,
    date: e.date ?? 0x58c1, // 2024-06-01
    time: e.time ?? 0x4800, // 09:00:00
    data: e.data,
  }));
  for (const m of meta) {
    offsets.push(parts.length);
    u32(0x04034b50); u16(20); u16(m.flags); u16(m.method); u16(m.time); u16(m.date);
    u32(m.crc); u32(m.data.length); u32(m.size); u16(m.name.length); u16(0);
    raw(m.name); raw(m.data);
  }
  const cd = parts.length;
  meta.forEach((m, i) => {
    u32(0x02014b50); u16(20); u16(20); u16(m.flags); u16(m.method); u16(m.time); u16(m.date);
    u32(m.crc); u32(m.data.length); u32(m.size); u16(m.name.length); u16(0); u16(0); u16(0); u16(0); u32(0);
    u32(offsets[i]!); raw(m.name);
  });
  const cdSize = parts.length - cd;
  u32(0x06054b50); u16(0); u16(0); u16(meta.length); u16(meta.length); u32(cdSize); u32(cd); u16(0);
  return new Uint8Array(parts);
}

const text = enc.encode('hello hello hello hello hello hello hello hello\n'.repeat(40));
const deflated = new Uint8Array(deflateRawSync(text));

function sample(): Uint8Array {
  return build(
    [
      { name: 'docs/', data: new Uint8Array() },
      { name: 'docs/readme.txt', data: deflated, method: 8 },
      { name: 'photo.png', data: enc.encode('PNGDATA') },
    ],
    [new Uint8Array(), text, enc.encode('PNGDATA')],
  );
}

describe('listArchive', () => {
  it('lists names, sizes, methods and dates from the central directory', async () => {
    const list = await listArchive(bytesSource(sample()));
    expect(list.entries.map((e) => [e.name, e.isDir, e.sizeBytes, e.methodName, e.modified])).toEqual([
      ['docs/', true, 0, 'Stored', '2024-06-01 09:00'],
      ['docs/readme.txt', false, text.length, 'Deflate', '2024-06-01 09:00'],
      ['photo.png', false, 7, 'Stored', '2024-06-01 09:00'],
    ]);
    expect(list.fileCount).toBe(2);
    expect(list.totalBytes).toBe(text.length + 7);
    expect(list.totalCompressed).toBe(deflated.length + 7);
  });

  it('reads a Blob by ranges, as a picked file is read', async () => {
    const src = blobSource(new NodeBlob([sample()]) as unknown as Blob);
    const list = await listArchive(src);
    expect(new TextDecoder().decode(await extractEntry(src, list.entries[2]!))).toBe('PNGDATA');
  });

  it('reads archives written by core/archive/zip.ts', async () => {
    const list = await listArchive(bytesSource(zip([{ name: 'a.txt', bytes: enc.encode('abc') }])));
    expect(list.entries[0]).toMatchObject({ name: 'a.txt', sizeBytes: 3, supported: true, unsafe: null });
  });

  it('refuses something that is not a ZIP', async () => {
    await expect(listArchive(bytesSource(enc.encode('just some text, nothing more')))).rejects.toThrow(ZipError);
  });

  it('marks encrypted entries and methods it cannot unpack', async () => {
    const list = await listArchive(
      bytesSource(
        build(
          [
            { name: 'secret.txt', data: enc.encode('xxxx'), flags: 1 },
            { name: 'big.bin', data: enc.encode('yyyy'), method: 14 },
          ],
          [enc.encode('xxxx'), enc.encode('yyyy')],
        ),
      ),
    );
    expect(list.entries[0]).toMatchObject({ encrypted: true, supported: false });
    expect(list.entries[1]).toMatchObject({ methodName: 'LZMA', supported: false });
  });
});

describe('extractEntry', () => {
  it('unpacks stored and deflated entries and checks the CRC', async () => {
    const src = bytesSource(sample());
    const list = await listArchive(src);
    expect(new TextDecoder().decode(await extractEntry(src, list.entries[1]!))).toBe(new TextDecoder().decode(text));
    expect(new TextDecoder().decode(await extractEntry(src, list.entries[2]!))).toBe('PNGDATA');
  });

  it('stops a deflated entry that unpacks past its declared size, as a zip bomb would', async () => {
    const src = bytesSource(build([{ name: 'bomb.txt', data: deflated, method: 8, size: 100 }], [text]));
    const [entry] = (await listArchive(src)).entries;
    await expect(extractEntry(src, entry!)).rejects.toThrow(/more than the archive says/);
  });

  it('refuses an entry whose declared size is over the limit before unpacking it', async () => {
    const src = bytesSource(sample());
    const list = await listArchive(src);
    await expect(extractEntry(src, list.entries[1]!, { limit: 100 })).rejects.toThrow(/limit/);
  });

  it('returns a truncated preview without complaining', async () => {
    const src = bytesSource(sample());
    const list = await listArchive(src);
    const head = await extractEntry(src, list.entries[1]!, { limit: 10, truncate: true });
    expect(new TextDecoder().decode(head)).toBe('hello hell');
  });

  it('reports a damaged entry when the CRC does not match', async () => {
    const src = bytesSource(build([{ name: 'a.txt', data: enc.encode('abc'), crc: 1 }], [enc.encode('abc')]));
    const [entry] = (await listArchive(src)).entries;
    await expect(extractEntry(src, entry!)).rejects.toThrow(/damaged/);
  });

  it('refuses encrypted entries with a reason', async () => {
    const src = bytesSource(build([{ name: 's.txt', data: enc.encode('x'), flags: 1 }], [enc.encode('x')]));
    const [entry] = (await listArchive(src)).entries;
    await expect(extractEntry(src, entry!)).rejects.toThrow(/password/);
  });
});

describe('unsafePathReason', () => {
  it('allows ordinary relative paths', () => {
    expect(unsafePathReason('docs/a/b.txt')).toBeNull();
    expect(unsafePathReason('notes..txt')).toBeNull();
  });
  it('refuses paths that climb out of the folder or start at a root', () => {
    expect(unsafePathReason('../../etc/passwd')).toMatch(/\.\./);
    expect(unsafePathReason('docs\\..\\..\\x.dll')).toMatch(/\.\./);
    expect(unsafePathReason('/etc/passwd')).toMatch(/root/);
    expect(unsafePathReason('C:/Windows/x.dll')).toMatch(/drive/);
  });
});

describe('planExtractAll', () => {
  const e = (over: Partial<ArchiveEntry>): ArchiveEntry => ({
    index: 0, name: 'a', isDir: false, method: 0, methodName: 'Stored', supported: true, encrypted: false,
    compressedBytes: 1, sizeBytes: 1, crc: 0, modified: '', localOffset: 0, unsafe: null, ...over,
  });

  it('keeps safe files, skips folders, and says why it skipped the rest', () => {
    const plan = planExtractAll(
      [e({ name: 'd/', isDir: true }), e({ name: 'd/a.txt', sizeBytes: 5 }), e({ name: '../x', unsafe: 'climbs' }), e({ name: 'k', encrypted: true, supported: false })],
      100,
    );
    expect(plan.files.map((f) => f.name)).toEqual(['d/a.txt']);
    expect(plan.skipped.map((s) => s.entry.name)).toEqual(['../x', 'k']);
    expect(plan.totalBytes).toBe(5);
    expect(plan.overLimit).toBe(false);
  });

  it('flags a total past the limit', () => {
    expect(planExtractAll([e({ sizeBytes: 60 }), e({ sizeBytes: 60 })], 100).overLimit).toBe(true);
  });
});

describe('helpers', () => {
  it('says how much smaller an entry is packed', () => {
    expect(savedPercent(1000, 250)).toBe(75);
    expect(savedPercent(0, 0)).toBe(0);
  });
  it('picks a preview by extension', () => {
    expect(previewKind('a/b.TXT')).toBe('text');
    expect(previewKind('pic.jpeg')).toBe('image');
    expect(previewKind('x.exe')).toBe(null);
  });
});

describe('runUnzipJob', () => {
  it('lists, then unpacks several entries in one job', async () => {
    const file = new NodeBlob([sample()]) as unknown as Blob;
    const list = (await runUnzipJob({ op: 'list', file })) as Awaited<ReturnType<typeof listArchive>>;
    const out = (await runUnzipJob({ op: 'extract', file, entries: [list.entries[2]!, list.entries[1]!] })) as Uint8Array[];
    expect(out.map((b) => b.length)).toEqual([7, text.length]);
  });
});
