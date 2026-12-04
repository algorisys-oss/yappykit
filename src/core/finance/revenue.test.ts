import { describe, it, expect } from 'vitest';
import { growthForTarget, projectRevenue } from './revenue';

describe('revenue projection', () => {
  it('starts at this month and grows each month after', () => {
    const r = projectRevenue({ monthly: 10000, growthPct: 10, months: 3 });
    expect(r.schedule.map((m) => m.revenue)).toEqual([10000, 11000, 12100].map((n) => expect.closeTo(n, 6)));
    expect(r.schedule.map((m) => m.cumulative)).toEqual([10000, 21000, 33100].map((n) => expect.closeTo(n, 6)));
    expect(r.total).toBeCloseTo(33100, 6);
    expect(r.finalMonth).toBeCloseTo(12100, 6);
  });

  it('is flat with no growth, and shrinks with negative growth', () => {
    expect(projectRevenue({ monthly: 5000, growthPct: 0, months: 12 }).total).toBeCloseTo(60000, 6);
    expect(projectRevenue({ monthly: 1000, growthPct: -50, months: 2 }).finalMonth).toBeCloseTo(500, 6);
  });

  it('refuses fewer than one month', () => {
    expect(() => projectRevenue({ monthly: 100, growthPct: 5, months: 0 })).toThrow(/at least 1/);
  });
});

describe('growth needed for a target', () => {
  it('finds the steady monthly rate that reaches the target in the last month', () => {
    expect(growthForTarget(10000, 12100, 3)).toBeCloseTo(10, 6);
    expect(growthForTarget(10000, 20000, 13)).toBeCloseTo(5.9463, 3);
  });

  it('needs at least two months, so there is a step to grow over', () => {
    expect(() => growthForTarget(10000, 12000, 1)).toThrow(/at least 2/);
  });
});
