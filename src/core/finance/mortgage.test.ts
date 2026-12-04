import { describe, it, expect } from 'vitest';
import { mortgage } from './mortgage';

const base = { price: 400_000, down: 20, downIsPct: true, years: 30, ratePct: 6.5, taxYearly: 0, insuranceYearly: 0 };

describe('a home loan from the price and the down payment', () => {
  it('borrows the price less the down payment, as a percent', () => {
    const r = mortgage(base);
    expect(r.downAmount).toBe(80_000);
    expect(r.loan).toBe(320_000);
    // 320,000 × 0.0054167 / (1 − 1.0054167^−360) = 2,022.62
    expect(r.payment).toBeCloseTo(2_022.62, 2);
    expect(r.totalInterest).toBeCloseTo(408_142.36, 1);
    expect(r.schedule).toHaveLength(360);
  });

  it('takes the down payment as an amount too', () => {
    const r = mortgage({ ...base, down: 80_000, downIsPct: false });
    expect(r.downPct).toBeCloseTo(20, 9);
    expect(r.loan).toBe(320_000);
  });

  it('adds a twelfth of the yearly tax and insurance to the monthly cost', () => {
    const r = mortgage({ ...base, taxYearly: 4_800, insuranceYearly: 1_200 });
    expect(r.monthlyTax).toBe(400);
    expect(r.monthlyInsurance).toBe(100);
    expect(r.monthlyTotal).toBeCloseTo(2_522.62, 2);
  });

  it('refuses a down payment that covers the whole price', () => {
    expect(() => mortgage({ ...base, down: 100 })).toThrow(/nothing to borrow/);
    expect(() => mortgage({ ...base, down: 500_000, downIsPct: false })).toThrow(/nothing to borrow/);
  });
});
