import { describe, it, expect } from 'vitest';
import { cagr, growAt } from './cagr';

describe('compound annual growth rate', () => {
  it('finds the steady yearly rate between two values', () => {
    // (20,000 / 10,000)^(1/5) − 1 = 14.87%
    expect(cagr(10_000, 20_000, 5)).toBeCloseTo(14.87, 2);
    expect(cagr(100, 81, 2)).toBeCloseTo(-10, 6);
  });

  it('grows a value at a given rate, the other way round', () => {
    expect(growAt(10_000, 8, 5)).toBeCloseTo(14_693.28, 2);
    expect(cagr(10_000, growAt(10_000, 8, 5), 5)).toBeCloseTo(8, 9);
  });

  it('refuses values it cannot take a root of', () => {
    expect(() => cagr(0, 100, 5)).toThrow(/starting value/i);
    expect(() => cagr(100, -5, 5)).toThrow(/ending value/i);
    expect(() => cagr(100, 200, 0)).toThrow(/years/i);
  });
});
