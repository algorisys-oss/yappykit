import { describe, it, expect } from 'vitest';
import { futureCost, purchasingPower } from './inflation';

describe('inflation', () => {
  it('raises a price by the yearly rate, compounded', () => {
    expect(futureCost(100, 3, 10)).toBeCloseTo(134.39, 2);
    expect(futureCost(1_000, 6, 20)).toBeCloseTo(3_207.14, 2);
  });

  it('shows what a sum will buy in today’s money', () => {
    expect(purchasingPower(100, 3, 10)).toBeCloseTo(74.41, 2);
    expect(purchasingPower(100_000, 6, 20)).toBeCloseTo(31_180.47, 2);
  });

  it('is the inverse of the future cost', () => {
    expect(purchasingPower(futureCost(250, 4.5, 12), 4.5, 12)).toBeCloseTo(250, 9);
  });
});
