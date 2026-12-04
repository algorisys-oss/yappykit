import { describe, it, expect } from 'vitest';
import type { RandomBytes } from './random';
import { parseItems, pickItems } from './pick';

/** A byte source that replays a fixed list, so the draws are checkable by hand. */
const replay = (...bytes: number[]): RandomBytes => {
  let i = 0;
  return (n) => {
    const out = new Uint8Array(n);
    for (let k = 0; k < n; k++) out[k] = bytes[i++ % bytes.length]!;
    return out;
  };
};

describe('reading the list', () => {
  it('takes one item per line, trimmed, blanks dropped', () => {
    expect(parseItems('  Ana \n\nBen\nCleo\n')).toEqual(['Ana', 'Ben', 'Cleo']);
  });

  it('splits a single line on commas', () => {
    expect(parseItems('red, green ,blue')).toEqual(['red', 'green', 'blue']);
  });

  it('can drop repeated entries, ignoring case', () => {
    expect(parseItems('Ana\nana\nBen', { dedupe: true })).toEqual(['Ana', 'Ben']);
  });
});

describe('picking', () => {
  it('draws without putting picks back', () => {
    // Byte 2 picks c, which swaps places with a; byte 0 then picks the first of
    // the three left, which is b.
    expect(pickItems(['a', 'b', 'c', 'd'], 2, replay(2, 0))).toEqual(['c', 'b']);
  });

  it('shuffles the whole list when asked for all of it', () => {
    const all = pickItems(['a', 'b', 'c', 'd', 'e'], 5);
    expect([...all].sort()).toEqual(['a', 'b', 'c', 'd', 'e']);
  });

  it('cannot pick more than there are', () => {
    expect(() => pickItems(['a', 'b'], 3)).toThrow('only 2');
    expect(() => pickItems([], 1)).toThrow('Add some');
  });
});
