import { describe, it, expect } from 'vitest';
import { sipFutureValue } from './sip';

describe('a monthly SIP', () => {
  it('compounds each instalment from the start of its month', () => {
    // 5,000 × ((1.01^120 − 1) / 0.01) × 1.01 = 11,61,695.38
    const r = sipFutureValue({ monthly: 5_000, ratePct: 12, years: 10 });
    expect(r.value).toBeCloseTo(1_161_695.38, 1);
    expect(r.invested).toBe(600_000);
    expect(r.gain).toBeCloseTo(561_695.38, 1);
  });

  it('is worth one month of growth more than paying at month end', () => {
    const r = sipFutureValue({ monthly: 1_000, ratePct: 12, years: 1 });
    expect(r.value).toBeCloseTo(12_809.33, 2);
  });

  it('is just the sum paid at a zero return', () => {
    expect(sipFutureValue({ monthly: 1_000, ratePct: 0, years: 2 }).value).toBe(24_000);
  });

  it('gives a year-by-year schedule that ends on the total', () => {
    const r = sipFutureValue({ monthly: 5_000, ratePct: 12, years: 10 });
    expect(r.schedule).toHaveLength(10);
    expect(r.schedule.at(-1)!.value).toBeCloseTo(r.value, 6);
    expect(r.schedule[0]!.invested).toBe(60_000);
  });
});
