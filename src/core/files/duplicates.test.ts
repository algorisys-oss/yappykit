import { describe, it, expect } from 'vitest';
import { duplicateGroups, sizeCandidates } from './duplicates';

describe('sizeCandidates', () => {
  it('keeps only sizes shared by two or more files, and counts empty files apart', () => {
    const r = sizeCandidates([
      { path: 'a', size: 10 },
      { path: 'b', size: 20 },
      { path: 'c', size: 10 },
      { path: 'd', size: 0 },
      { path: 'e', size: 0 },
      { path: 'f', size: 30 },
    ]);
    expect(r.groups.map((g) => g.map((e) => e.path))).toEqual([['a', 'c']]);
    expect(r.empty).toBe(2);
    expect(r.toHash).toBe(2);
    expect(r.bytesToHash).toBe(20);
  });
});

describe('duplicateGroups', () => {
  it('groups by size and hash, most wasted space first', () => {
    const g = duplicateGroups([
      { path: 'x/1.jpg', size: 100, hash: 'aa' },
      { path: 'y/1.jpg', size: 100, hash: 'aa' },
      { path: 'z/2.jpg', size: 100, hash: 'bb' },
      { path: 'v/big', size: 5000, hash: 'cc' },
      { path: 'w/big', size: 5000, hash: 'cc' },
      { path: 'q/big', size: 5000, hash: 'cc' },
    ]);
    expect(g.groups.map((d) => [d.hash, d.files.map((f) => f.path), d.wasted])).toEqual([
      ['cc', ['q/big', 'v/big', 'w/big'], 10000],
      ['aa', ['x/1.jpg', 'y/1.jpg'], 100],
    ]);
    expect(g.extraCopies).toBe(3);
    expect(g.wasted).toBe(10100);
  });

  it('never joins same-hash files of different sizes', () => {
    const g = duplicateGroups([
      { path: 'a', size: 1, hash: 'h' },
      { path: 'b', size: 2, hash: 'h' },
    ]);
    expect(g.groups).toEqual([]);
  });
});
