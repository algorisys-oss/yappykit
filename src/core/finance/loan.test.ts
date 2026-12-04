import { describe, it, expect } from 'vitest';
import { amortize } from './loan';

describe('a loan repaid in equal monthly payments', () => {
  it('matches the annuity formula', () => {
    // 10,000 × 0.005 / (1 − 1.005^−12) = 860.66
    const r = amortize({ principal: 10_000, ratePct: 6, months: 12, extra: 0 });
    expect(r.payment).toBeCloseTo(860.66, 2);
    expect(r.totalInterest).toBeCloseTo(327.97, 2);
    expect(r.months).toBe(12);
    expect(r.schedule.at(-1)!.balance).toBeCloseTo(0, 6);
  });

  it('gives the EMI on an Indian home loan', () => {
    // ₹10,00,000 at 9% for 20 years: EMI 8,997.26
    const r = amortize({ principal: 1_000_000, ratePct: 9, months: 240, extra: 0 });
    expect(r.payment).toBeCloseTo(8_997.26, 2);
    expect(r.totalInterest).toBeCloseTo(1_159_342.29, 1);
  });

  it('splits each payment into interest and principal', () => {
    const r = amortize({ principal: 10_000, ratePct: 6, months: 12, extra: 0 });
    expect(r.schedule[0]!.interest).toBeCloseTo(50, 6);
    expect(r.schedule[0]!.principal).toBeCloseTo(810.66, 2);
    const paid = r.schedule.reduce((s, m) => s + m.principal, 0);
    expect(paid).toBeCloseTo(10_000, 6);
  });

  it('finishes early and saves interest with an extra payment', () => {
    const base = amortize({ principal: 10_000, ratePct: 6, months: 12, extra: 0 });
    const r = amortize({ principal: 10_000, ratePct: 6, months: 12, extra: 200 });
    expect(r.months).toBeLessThan(12);
    expect(r.totalInterest).toBeLessThan(base.totalInterest);
    expect(r.schedule.at(-1)!.balance).toBeCloseTo(0, 6);
    // The last payment is only what is left, never an overpayment.
    expect(r.schedule.at(-1)!.payment).toBeLessThanOrEqual(r.payment + 200 + 1e-9);
  });

  it('divides evenly at a zero rate', () => {
    const r = amortize({ principal: 1_200, ratePct: 0, months: 12, extra: 0 });
    expect(r.payment).toBe(100);
    expect(r.totalInterest).toBe(0);
  });
});
