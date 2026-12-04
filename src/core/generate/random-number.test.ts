import { describe, it, expect } from 'vitest';
import type { RandomBytes } from './random';
import { randomIntegers } from './random-number';

/** A byte source that replays a fixed list, so the draws are checkable by hand. */
const replay = (...bytes: number[]): RandomBytes => {
  let i = 0;
  return (n) => {
    const out = new Uint8Array(n);
    for (let k = 0; k < n; k++) out[k] = bytes[i++ % bytes.length]!;
    return out;
  };
};

describe('random whole numbers in a range', () => {
  it('draws each number from the crypto source', () => {
    expect(randomIntegers({ min: 1, max: 6, count: 3, unique: false }, replay(0, 5, 2))).toEqual([1, 6, 3]);
  });

  it('allows repeats unless asked not to', () => {
    expect(randomIntegers({ min: 1, max: 6, count: 3, unique: false }, replay(0))).toEqual([1, 1, 1]);
    const unique = randomIntegers({ min: 1, max: 6, count: 3, unique: true }, replay(0, 0, 1, 2));
    expect(new Set(unique).size).toBe(3);
  });

  it('can draw every number in a small range once, as a shuffle', () => {
    const all = randomIntegers({ min: 1, max: 10, count: 10, unique: true });
    expect([...all].sort((a, b) => a - b)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
  });

  it('sorts when asked', () => {
    expect(randomIntegers({ min: 1, max: 6, count: 3, unique: false, sort: 'asc' }, replay(5, 0, 2))).toEqual([1, 3, 6]);
    expect(randomIntegers({ min: 1, max: 6, count: 3, unique: false, sort: 'desc' }, replay(5, 0, 2))).toEqual([6, 3, 1]);
  });

  it('handles negative ranges and ranges wider than 32 bits', () => {
    expect(randomIntegers({ min: -3, max: -1, count: 1, unique: false }, replay(1))).toEqual([-2]);
    const [big] = randomIntegers({ min: 0, max: 2 ** 40, count: 1, unique: false });
    expect(big).toBeGreaterThanOrEqual(0);
    expect(big).toBeLessThanOrEqual(2 ** 40);
  });

  it('explains impossible requests', () => {
    expect(() => randomIntegers({ min: 5, max: 1, count: 1, unique: false })).toThrow('smaller than');
    expect(() => randomIntegers({ min: 1, max: 5, count: 6, unique: true })).toThrow('only 5 different');
    expect(() => randomIntegers({ min: 1.5, max: 5, count: 1, unique: false })).toThrow('whole numbers');
    expect(() => randomIntegers({ min: 1, max: 5, count: 0, unique: false })).toThrow('from 1 to');
  });
});
