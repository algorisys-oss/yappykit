import { describe, it, expect } from 'vitest';
import { simplifyRatio, solveProportion, splitByRatio } from './ratio';

describe('simplifying a ratio', () => {
  it('divides by the greatest common divisor', () => {
    expect(simplifyRatio([12, 18])).toEqual([2, 3]);
    expect(simplifyRatio([10, 15, 25])).toEqual([2, 3, 5]);
  });
  it('clears decimals first', () => {
    expect(simplifyRatio([1.5, 2.25])).toEqual([2, 3]);
  });
  it('refuses zero and negative parts', () => {
    expect(() => simplifyRatio([0, 3])).toThrow(/greater than 0/);
  });
});

describe('solving a : b = c : x', () => {
  it('cross-multiplies', () => {
    expect(solveProportion(3, 4, 9)).toBe(12);
    expect(solveProportion(2, 5, 7)).toBeCloseTo(17.5, 12);
  });
  it('refuses a zero first term', () => {
    expect(() => solveProportion(0, 4, 9)).toThrow(/cannot be 0/);
  });
});

describe('splitting a total by a ratio', () => {
  it('shares the total in proportion', () => {
    expect(splitByRatio(120, [1, 2, 3])).toEqual([20, 40, 60]);
    expect(splitByRatio(100, [1, 2])).toEqual([100 / 3, 200 / 3]);
  });
});
