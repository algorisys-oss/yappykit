import { describe, it, expect } from 'vitest';
import { convertPay } from './salary';

const week = { hoursPerWeek: 40, daysPerWeek: 5, weeksPerYear: 52 };

describe('pay converted between periods', () => {
  it('turns an hourly rate into every other period', () => {
    const r = convertPay(25, 'hourly', week);
    expect(r.yearly).toBe(52_000);
    expect(r.monthly).toBeCloseTo(4_333.33, 2);
    expect(r.weekly).toBe(1_000);
    expect(r.daily).toBe(200);
    expect(r.hourly).toBe(25);
  });

  it('turns a yearly salary back into an hourly rate', () => {
    const r = convertPay(52_000, 'yearly', week);
    expect(r.hourly).toBeCloseTo(25, 9);
    expect(r.daily).toBeCloseTo(200, 9);
  });

  it('counts only the weeks that are paid', () => {
    const r = convertPay(25, 'hourly', { ...week, weeksPerYear: 48 });
    expect(r.yearly).toBe(48_000);
    expect(r.monthly).toBe(4_000);
  });

  it('starts from a monthly or daily figure', () => {
    expect(convertPay(4_000, 'monthly', week).yearly).toBe(48_000);
    expect(convertPay(200, 'daily', week).weekly).toBe(1_000);
  });

  it('needs hours, days and weeks to convert through', () => {
    expect(() => convertPay(25, 'hourly', { ...week, hoursPerWeek: 0 })).toThrow(/hours/i);
  });
});
