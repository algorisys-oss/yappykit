import { describe, it, expect } from 'vitest';
import { compoundGrowth } from './compound';

describe('compound growth', () => {
  it('matches the textbook formula for a lump sum, compounded yearly', () => {
    // 10,000 × 1.05^10 = 16,288.946...
    const r = compoundGrowth({ principal: 10_000, ratePct: 5, years: 10, perYear: 1, monthly: 0 });
    expect(r.balance).toBeCloseTo(16_288.95, 2);
    expect(r.interest).toBeCloseTo(6_288.95, 2);
    expect(r.deposited).toBe(10_000);
  });

  it('earns more the more often interest is added', () => {
    // 10,000 × (1 + 0.05/12)^120 = 16,470.09...
    const monthly = compoundGrowth({ principal: 10_000, ratePct: 5, years: 10, perYear: 12, monthly: 0 });
    expect(monthly.balance).toBeCloseTo(16_470.09, 2);
    const daily = compoundGrowth({ principal: 10_000, ratePct: 5, years: 10, perYear: 365, monthly: 0 });
    expect(daily.balance).toBeGreaterThan(monthly.balance);
    expect(daily.balance).toBeLessThan(10_000 * Math.exp(0.5));
  });

  it('adds monthly deposits at the end of each month', () => {
    // An ordinary annuity: 100 × ((1 + 0.005)^12 − 1) / 0.005 = 1,233.56
    const r = compoundGrowth({ principal: 0, ratePct: 6, years: 1, perYear: 12, monthly: 100 });
    expect(r.balance).toBeCloseTo(1_233.56, 2);
    expect(r.deposited).toBe(1_200);
  });

  it('gives one row per year that adds up to the total', () => {
    const r = compoundGrowth({ principal: 1_000, ratePct: 7, years: 3, perYear: 4, monthly: 50 });
    expect(r.schedule).toHaveLength(3);
    expect(r.schedule.at(-1)!.balance).toBeCloseTo(r.balance, 6);
    expect(r.schedule.reduce((s, y) => s + y.interest, 0)).toBeCloseTo(r.interest, 6);
  });

  it('handles a zero rate and part years', () => {
    expect(compoundGrowth({ principal: 500, ratePct: 0, years: 2, perYear: 12, monthly: 10 }).balance).toBe(740);
    const half = compoundGrowth({ principal: 1_000, ratePct: 12, years: 0.5, perYear: 12, monthly: 0 });
    expect(half.balance).toBeCloseTo(1000 * 1.01 ** 6, 6);
    expect(half.schedule).toHaveLength(1);
  });
});
