import { describe, it, expect } from 'vitest';
// jsdom's Blob has no arrayBuffer(); Node's is the one a browser and a worker behave like.
import { Blob as NodeBlob } from 'node:buffer';
import { archivePaths, checkBatch, archiveName, buildZip, ZIP_CREATE_LIMIT, MAX_ZIP_ENTRIES } from './zip-build';
import { bytesSource, listArchive, extractEntry } from './unzip';

describe('archivePaths', () => {
  it('keeps folder structure with forward slashes', () => {
    expect(archivePaths(['photos/2024/a.jpg', 'photos\\notes.txt'])).toEqual(['photos/2024/a.jpg', 'photos/notes.txt']);
  });

  it('never writes a path that climbs out or starts at a root', () => {
    expect(archivePaths(['/etc/passwd', '../x.txt', 'C:\\Users\\me\\y.txt', './z.txt'])).toEqual([
      'etc/passwd',
      'x.txt',
      'Users/me/y.txt',
      'z.txt',
    ]);
  });

  it('renames repeats instead of losing one', () => {
    expect(archivePaths(['a.jpg', 'a.jpg', 'b/a.jpg'])).toEqual(['a.jpg', 'a-2.jpg', 'b/a.jpg']);
  });

  it('names a nameless file', () => {
    expect(archivePaths(['', '..'])).toEqual(['file', 'file-2']);
  });
});

describe('checkBatch', () => {
  it('accepts an ordinary batch', () => {
    expect(checkBatch([{ size: 10 }, { size: 20 }])).toBeNull();
  });
  it('refuses an empty batch, a batch over the size limit, and too many files', () => {
    expect(checkBatch([])).toMatch(/Add/);
    expect(checkBatch([{ size: ZIP_CREATE_LIMIT }, { size: 1 }])).toMatch(/MB/);
    expect(checkBatch(Array.from({ length: MAX_ZIP_ENTRIES + 1 }, () => ({ size: 0 })))).toMatch(/65,535/);
  });
});

describe('archiveName', () => {
  it('uses the shared top folder when there is one', () => {
    expect(archiveName(['trip/a.jpg', 'trip/b/c.jpg'])).toBe('trip.zip');
  });
  it('uses the file name for a single file, else archive.zip', () => {
    expect(archiveName(['report.pdf'])).toBe('report.zip');
    expect(archiveName(['a.txt', 'b.txt'])).toBe('archive.zip');
  });
});

describe('buildZip', () => {
  it('writes an archive the reader opens back to the same bytes', async () => {
    const out = await buildZip([
      { path: 'trip/a.txt', file: new NodeBlob(['alpha']) as unknown as Blob },
      { path: 'trip/a.txt', file: new NodeBlob(['beta']) as unknown as Blob },
    ]);
    const src = bytesSource(out);
    const list = await listArchive(src);
    expect(list.entries.map((e) => e.name)).toEqual(['trip/a.txt', 'trip/a-2.txt']);
    expect(new TextDecoder().decode(await extractEntry(src, list.entries[1]!))).toBe('beta');
  });
});
