import { describe, it, expect } from 'vitest';
import { commission, salesForEarnings } from './commission';

const FLAT = [{ upTo: Infinity, ratePct: 5 }];
const TIERED = [
  { upTo: 10000, ratePct: 5 },
  { upTo: 50000, ratePct: 8 },
  { upTo: Infinity, ratePct: 10 },
];

describe('commission', () => {
  it('applies one flat rate to all sales, plus the base pay', () => {
    const r = commission(50000, FLAT, 2000);
    expect(r.commission).toBeCloseTo(2500, 10);
    expect(r.total).toBeCloseTo(4500, 10);
    expect(r.effectivePct).toBeCloseTo(5, 10);
  });

  it('pays each tier rate only on the sales inside that tier', () => {
    const r = commission(60000, TIERED, 0);
    expect(r.bands.map((b) => b.sales)).toEqual([10000, 40000, 10000]);
    expect(r.bands.map((b) => b.commission)).toEqual([500, 3200, 1000]);
    expect(r.commission).toBeCloseTo(4700, 10);
    expect(r.effectivePct).toBeCloseTo(7.8333, 3);
  });

  it('leaves the upper tiers empty when sales stop short of them', () => {
    const r = commission(8000, TIERED, 0);
    expect(r.commission).toBeCloseTo(400, 10);
    expect(r.bands.map((b) => b.sales)).toEqual([8000, 0, 0]);
  });

  it('refuses tiers that do not rise, or a last tier with an end', () => {
    expect(() => commission(100, [{ upTo: 500, ratePct: 5 }, { upTo: 400, ratePct: 8 }, { upTo: Infinity, ratePct: 1 }], 0)).toThrow(/higher/);
    expect(() => commission(100, [{ upTo: 500, ratePct: 5 }], 0)).toThrow(/last tier/);
  });
});

describe('sales needed for an earnings goal', () => {
  it('works back through the tiers', () => {
    expect(salesForEarnings(TIERED, 4700, 0)).toBeCloseTo(60000, 6);
    expect(salesForEarnings(TIERED, 300, 0)).toBeCloseTo(6000, 6);
    expect(salesForEarnings(TIERED, 500, 0)).toBeCloseTo(10000, 6);
  });

  it('takes the base pay off the goal first', () => {
    expect(salesForEarnings(FLAT, 4500, 2000)).toBeCloseTo(50000, 6);
    expect(salesForEarnings(FLAT, 1500, 2000)).toBe(0);
  });

  it('says when no amount of sales reaches the goal', () => {
    expect(() => salesForEarnings([{ upTo: Infinity, ratePct: 0 }], 100, 0)).toThrow(/no amount of sales/);
  });
});
