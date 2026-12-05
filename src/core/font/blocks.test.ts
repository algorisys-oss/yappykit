import { describe, it, expect } from 'vitest';
import { blockCoverage, codepointsIn, BLOCKS } from './blocks';

const set = (...ranges: [number, number][]) => ({
  has: (cp: number) => ranges.some(([a, b]) => cp >= a && cp <= b),
});

describe('blockCoverage', () => {
  it('counts the code points covered in each block, leaving out empty blocks', () => {
    const r = blockCoverage(set([0x41, 0x5a], [0x3b1, 0x3c9]));
    expect(r).toEqual([
      { name: 'Basic Latin', start: 0x20, end: 0x7e, covered: 26, size: 95 },
      { name: 'Greek and Coptic', start: 0x370, end: 0x3ff, covered: 25, size: 144 },
    ]);
  });

  it('keeps the block table sorted and non-overlapping', () => {
    for (let i = 1; i < BLOCKS.length; i++) expect(BLOCKS[i]!.start).toBeGreaterThan(BLOCKS[i - 1]!.end);
  });
});

describe('codepointsIn', () => {
  it('lists covered code points in order, up to a limit, skipping controls', () => {
    expect(codepointsIn(set([0x0, 0x22], [0x1f600, 0x1f601]), 10)).toEqual([0x20, 0x21, 0x22, 0x1f600, 0x1f601]);
    expect(codepointsIn(set([0x41, 0x5a]), 3)).toEqual([0x41, 0x42, 0x43]);
  });
});
