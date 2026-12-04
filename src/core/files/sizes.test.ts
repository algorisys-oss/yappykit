import { describe, it, expect } from 'vitest';
import { buildTree, extensionOf, formatBytes, summarize } from './sizes';

const entries = [
  { path: 'trip/photos/a.JPG', size: 3_000_000 },
  { path: 'trip/photos/b.jpg', size: 2_000_000 },
  { path: 'trip/video/clip.mp4', size: 50_000_000 },
  { path: 'trip/notes.txt', size: 1_200 },
  { path: 'trip/README', size: 300 },
  { path: 'trip/.hidden', size: 10 },
];

describe('extensionOf', () => {
  it('lower-cases the last extension and treats dotfiles and bare names as none', () => {
    expect(extensionOf('a.JPG')).toBe('jpg');
    expect(extensionOf('archive.tar.gz')).toBe('gz');
    expect(extensionOf('README')).toBe('');
    expect(extensionOf('.hidden')).toBe('');
    expect(extensionOf('dir.v2/file')).toBe('');
  });
});

describe('summarize', () => {
  const s = summarize(entries, 3);

  it('totals every file', () => {
    expect(s.files).toBe(6);
    expect(s.bytes).toBe(55_001_510);
  });

  it('groups by extension, biggest first, with a share of the total', () => {
    expect(s.byType.map((t) => [t.ext, t.files, t.bytes])).toEqual([
      ['mp4', 1, 50_000_000],
      ['jpg', 2, 5_000_000],
      ['txt', 1, 1_200],
      ['', 2, 310],
    ]);
    expect(s.byType[0]!.share).toBeCloseTo(50_000_000 / 55_001_510);
  });

  it('lists the largest files first, up to the limit', () => {
    expect(s.largest.map((e) => e.path)).toEqual(['trip/video/clip.mp4', 'trip/photos/a.JPG', 'trip/photos/b.jpg']);
  });

  it('handles nothing', () => {
    expect(summarize([])).toEqual({ files: 0, bytes: 0, byType: [], largest: [] });
  });
});

describe('buildTree', () => {
  it('nests folders with recursive counts and sizes, biggest first', () => {
    const root = buildTree(entries);
    expect(root.files).toBe(6);
    expect(root.bytes).toBe(55_001_510);
    const trip = root.folders[0]!;
    expect(trip.name).toBe('trip');
    expect(trip.folders.map((f) => [f.name, f.path, f.files, f.bytes])).toEqual([
      ['video', 'trip/video', 1, 50_000_000],
      ['photos', 'trip/photos', 2, 5_000_000],
    ]);
    expect(trip.items.map((e) => e.path)).toEqual(['trip/notes.txt', 'trip/README', 'trip/.hidden']);
  });

  it('puts loose files at the root', () => {
    const root = buildTree([{ path: 'x.png', size: 5 }]);
    expect(root.folders).toEqual([]);
    expect(root.items).toEqual([{ path: 'x.png', size: 5 }]);
  });
});

describe('formatBytes', () => {
  it('uses 1024-byte units, as file managers on Windows do', () => {
    expect(formatBytes(0)).toBe('0 B');
    expect(formatBytes(1023)).toBe('1,023 B');
    expect(formatBytes(1536)).toBe('1.5 KB');
    expect(formatBytes(50_000_000)).toBe('47.7 MB');
    expect(formatBytes(3 * 1024 ** 3)).toBe('3.00 GB');
  });
});
