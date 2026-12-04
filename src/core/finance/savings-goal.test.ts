import { describe, it, expect } from 'vitest';
import { monthsToGoal, depositForGoal } from './savings-goal';

describe('reaching a savings goal', () => {
  it('counts whole months to the target with interest', () => {
    // ln((10,000 × i + 200) / 200) / ln(1 + i) at i = 5%/12 is 45.5, so month 46.
    const r = monthsToGoal({ target: 10_000, current: 0, monthly: 200, ratePct: 5 });
    expect(r.months).toBe(46);
    expect(r.balance).toBeGreaterThanOrEqual(10_000);
  });

  it('divides at a zero rate', () => {
    expect(monthsToGoal({ target: 10_000, current: 1_000, monthly: 500, ratePct: 0 }).months).toBe(18);
  });

  it('says zero months when the goal is already met', () => {
    expect(monthsToGoal({ target: 500, current: 600, monthly: 0, ratePct: 0 }).months).toBe(0);
  });

  it('refuses a goal that can never be reached', () => {
    expect(() => monthsToGoal({ target: 1_000, current: 0, monthly: 0, ratePct: 5 })).toThrow(/never/);
  });

  it('finds the monthly deposit that meets a deadline', () => {
    expect(depositForGoal({ target: 10_000, current: 0, months: 36, ratePct: 5 })).toBeCloseTo(258.04, 2);
    expect(depositForGoal({ target: 20_000, current: 2_000, months: 24, ratePct: 4 })).toBeCloseTo(714.98, 2);
    expect(depositForGoal({ target: 1_200, current: 0, months: 12, ratePct: 0 })).toBe(100);
    expect(depositForGoal({ target: 1_000, current: 5_000, months: 12, ratePct: 3 })).toBe(0);
  });
});
