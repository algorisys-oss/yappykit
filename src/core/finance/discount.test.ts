import { describe, it, expect } from 'vitest';
import { applyDiscounts, originalPrice } from './discount';

describe('discounts', () => {
  it('takes one percentage off', () => {
    const r = applyDiscounts(80, [25]);
    expect(r.final).toBe(60);
    expect(r.saved).toBe(20);
    expect(r.effectivePct).toBe(25);
  });

  it('stacks discounts one after another, so 20% then 10% is 28% off, not 30%', () => {
    const r = applyDiscounts(100, [20, 10]);
    expect(r.final).toBeCloseTo(72, 10);
    expect(r.effectivePct).toBeCloseTo(28, 10);
    expect(r.steps.map((s) => s.after)).toEqual([80, 72]);
  });

  it('ignores a zero discount and refuses one over 100%', () => {
    expect(applyDiscounts(50, [0]).final).toBe(50);
    expect(() => applyDiscounts(50, [120])).toThrow(/between 0 and 100/);
  });

  it('works back from a sale price to the price before the discount', () => {
    expect(originalPrice(60, 25)).toBeCloseTo(80, 10);
    expect(() => originalPrice(10, 100)).toThrow(/100%/);
  });
});
