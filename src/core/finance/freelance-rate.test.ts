import { describe, it, expect } from 'vitest';
import { freelanceRate } from './freelance-rate';

const base = { takeHome: 60_000, costs: 6_000, taxPct: 25, billableHoursPerWeek: 25, weeksOff: 6, dayHours: 8 };

describe('the rate a freelancer must charge', () => {
  it('grosses the goal up for tax, adds costs, and spreads it over billable hours', () => {
    const r = freelanceRate(base);
    expect(r.profit).toBeCloseTo(80_000, 9);
    expect(r.tax).toBeCloseTo(20_000, 9);
    expect(r.revenue).toBeCloseTo(86_000, 9);
    expect(r.billableHours).toBe(1_150);
    expect(r.hourly).toBeCloseTo(74.78, 2);
    expect(r.daily).toBeCloseTo(598.26, 2);
  });

  it('with no tax or costs, the rate is the goal over the hours', () => {
    const r = freelanceRate({ ...base, costs: 0, taxPct: 0, billableHoursPerWeek: 20, weeksOff: 2 });
    expect(r.hourly).toBeCloseTo(60_000 / 1_000, 9);
  });

  it('refuses a year with no billable time', () => {
    expect(() => freelanceRate({ ...base, weeksOff: 52 })).toThrow(/weeks/i);
    expect(() => freelanceRate({ ...base, taxPct: 100 })).toThrow(/tax/i);
  });
});
