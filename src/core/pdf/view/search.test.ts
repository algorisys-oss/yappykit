import { describe, it, expect } from 'vitest';
import { findInPages, itemHits } from './search';

const pages = [
  'Page 1\n\nThe quick brown fox jumps over the lazy dog.\nSecond line of text on this page.',
  'Page 2\n\nNo animals here.',
  '',
  'Fox, fox and FOX.',
];

describe('findInPages', () => {
  it('counts hits per page, ignoring case', () => {
    const r = findInPages(pages, 'fox');
    expect(r.total).toBe(4);
    expect(r.hits.map((h) => [h.page, h.count])).toEqual([[1, 1], [4, 3]]);
  });

  it('matches across a line break', () => {
    const r = findInPages(pages, 'dog. second');
    expect(r.hits.map((h) => h.page)).toEqual([1]);
  });

  it('gives a short snippet around each hit', () => {
    const r = findInPages(pages, 'lazy');
    expect(r.hits[0]!.snippets[0]).toContain('over the lazy dog');
  });

  it('caps the snippets kept per page but not the count', () => {
    const r = findInPages(pages, 'fox', 2);
    const p4 = r.hits.find((h) => h.page === 4)!;
    expect(p4.count).toBe(3);
    expect(p4.snippets).toHaveLength(2);
  });

  it('finds nothing for a blank query', () => {
    expect(findInPages(pages, '   ')).toEqual({ hits: [], total: 0 });
  });
});

describe('itemHits', () => {
  it('places a box over the matched part of a run, in proportion', () => {
    const rects = itemHits([{ str: 'abcdefghij', x: 100, y: 500, width: 100, height: 10 }], 'DEF');
    expect(rects).toHaveLength(1);
    expect(rects[0]!.x).toBeCloseTo(130, 6);
    expect(rects[0]!.width).toBeCloseTo(30, 6);
    expect(rects[0]!.y).toBeLessThan(500);
    expect(rects[0]!.height).toBe(10);
  });

  it('finds every occurrence in a run and skips runs without one', () => {
    const rects = itemHits(
      [
        { str: 'fox fox', x: 0, y: 0, width: 70, height: 10 },
        { str: 'dog', x: 0, y: 20, width: 30, height: 10 },
      ],
      'fox',
    );
    expect(rects.map((r) => r.x)).toEqual([0, 40]);
  });

  it('returns nothing for a blank query', () => {
    expect(itemHits([{ str: 'a', x: 0, y: 0, width: 1, height: 1 }], '')).toEqual([]);
  });
});
