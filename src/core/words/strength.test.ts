import { describe, it, expect } from 'vitest';
import { drawBits, wordsForBits, PASSPHRASE_GOALS } from './strength';

describe('drawBits', () => {
  it('counts a draw without repeats exactly: log2 of P × (P−1) × …', () => {
    // 4 words, 2 drawn without repeats: 4 × 3 = 12 ordered draws.
    expect(drawBits(4, 2)).toBeCloseTo(Math.log2(12), 9);
  });

  it('is a hair under count × log2(pool) for a big pool', () => {
    const exact = drawBits(1278, 6);
    expect(exact).toBeLessThan(6 * Math.log2(1278));
    expect(6 * Math.log2(1278) - exact).toBeLessThan(0.02);
  });

  it('is zero for nothing drawn or a pool too small to choose from', () => {
    expect(drawBits(1278, 0)).toBe(0);
    expect(drawBits(1, 3)).toBe(0);
  });
});

describe('wordsForBits', () => {
  it('finds the fewest words that reach the target', () => {
    // 10.32 bits a word: 4 words is 41, 5 is 51.6.
    expect(wordsForBits(50, 1278)).toBe(5);
    expect(wordsForBits(80, 1278)).toBe(8);
  });

  it('gives every goal at least its target', () => {
    for (const g of Object.values(PASSPHRASE_GOALS)) {
      expect(drawBits(1278, wordsForBits(g.bits, 1278))).toBeGreaterThanOrEqual(g.bits);
    }
  });

  it('cannot reach a target the pool is too small for', () => {
    expect(wordsForBits(50, 4)).toBe(Infinity);
  });
});
