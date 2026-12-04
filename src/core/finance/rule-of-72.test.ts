import { describe, it, expect } from 'vitest';
import { doublingYears, doublingRate } from './rule-of-72';

describe('the rule of 72', () => {
  it('estimates years to double, beside the exact answer', () => {
    const r = doublingYears(6);
    expect(r.estimate).toBe(12);
    expect(r.exact).toBeCloseTo(11.9, 2);
    expect(doublingYears(10).exact).toBeCloseTo(7.27, 2);
  });

  it('estimates the rate that doubles money in a given number of years', () => {
    const r = doublingRate(8);
    expect(r.estimate).toBe(9);
    expect(r.exact).toBeCloseTo(9.05, 2);
  });

  it('refuses a rate or a term that never doubles', () => {
    expect(() => doublingYears(0)).toThrow(/never doubles/);
    expect(() => doublingYears(-3)).toThrow(/never doubles/);
    expect(() => doublingRate(0)).toThrow(/more than 0/);
  });
});
