import { describe, it, expect } from 'vitest';
import { comparePages, pageCountNote } from './compare';

describe('comparePages', () => {
  it('marks identical pages as the same', () => {
    const r = comparePages(['a\nb', 'c'], ['a\nb', 'c']);
    expect(r.pages.map((p) => p.status)).toEqual(['same', 'same']);
    expect(r.changed).toBe(0);
  });

  it('diffs a changed page line by line, with counts', () => {
    const r = comparePages(['one\ntwo\nthree'], ['one\n2\nthree']);
    const p = r.pages[0]!;
    expect(p.status).toBe('changed');
    expect(p.added).toBe(1);
    expect(p.removed).toBe(1);
    expect(p.lines.filter((l) => l.type !== 'same').map((l) => l.text)).toEqual(['two', '2']);
    expect(r.changed).toBe(1);
  });

  it('reports pages that exist in only one file instead of diffing them against nothing silently', () => {
    const r = comparePages(['a', 'b', 'c'], ['a']);
    expect(r.pages.map((p) => p.status)).toEqual(['same', 'onlyFirst', 'onlyFirst']);
    expect(r.onlyFirst).toBe(2);
    const s = comparePages(['a'], ['a', 'z']);
    expect(s.pages[1]!.status).toBe('onlySecond');
    expect(s.onlySecond).toBe(1);
  });

  it('can ignore whitespace changes', () => {
    const r = comparePages(['a  b'], ['a b'], { ignoreWhitespace: true });
    expect(r.pages[0]!.status).toBe('same');
  });

  it('treats two blank pages as the same', () => {
    expect(comparePages([''], ['']).pages[0]!.status).toBe('same');
  });
});

describe('pageCountNote', () => {
  it('says when the counts match', () => {
    expect(pageCountNote(4, 4)).toBe('Both PDFs have 4 pages.');
    expect(pageCountNote(1, 1)).toBe('Both PDFs have 1 page.');
  });

  it('names the pages that only one file has', () => {
    expect(pageCountNote(5, 4)).toBe('The first PDF has 5 pages and the second has 4. Page 5 is only in the first.');
    expect(pageCountNote(2, 6)).toBe('The first PDF has 2 pages and the second has 6. Pages 3 to 6 are only in the second.');
  });
});
