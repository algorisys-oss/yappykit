import { describe, it, expect } from 'vitest';
import { allocate, splitEvenly, splitByOrder } from './bill-split';

const sum = (xs: number[]) => Math.round(xs.reduce((a, b) => a + b, 0) * 100) / 100;

describe('allocate', () => {
  it('gives out every cent, so the shares add up to the total exactly', () => {
    expect(allocate(100, [1, 1, 1], 2)).toEqual([33.34, 33.33, 33.33]);
    expect(sum(allocate(100, [1, 1, 1], 2))).toBe(100);
  });

  it('splits in proportion to the weights', () => {
    expect(allocate(90, [2, 1], 2)).toEqual([60, 30]);
  });

  it('works in whole units for a currency without cents', () => {
    expect(allocate(1000, [1, 1, 1], 0)).toEqual([334, 333, 333]);
  });

  it('splits evenly when every weight is zero', () => {
    expect(allocate(10, [0, 0], 2)).toEqual([5, 5]);
  });
});

describe('splitEvenly', () => {
  it('adds the tip, then splits the total to the cent', () => {
    const r = splitEvenly({ bill: 84, tipPct: 15, people: 3, decimals: 2 });
    expect(r.tip).toBeCloseTo(12.6, 10);
    expect(r.total).toBeCloseTo(96.6, 10);
    expect(r.shares).toEqual([32.2, 32.2, 32.2]);
  });

  it('says who pays the odd cent', () => {
    const r = splitEvenly({ bill: 100, tipPct: 0, people: 3, decimals: 2 });
    expect(r.shares).toEqual([33.34, 33.33, 33.33]);
  });

  it('refuses fewer than one person', () => {
    expect(() => splitEvenly({ bill: 10, tipPct: 0, people: 0, decimals: 2 })).toThrow(/at least one/);
  });
});

describe('splitByOrder', () => {
  it('shares tax and tip in proportion to what each person ordered', () => {
    // 30 + 10 of food, 10% tax, 20% tip on the food before tax.
    const r = splitByOrder({ orders: [30, 10], shared: 0, taxPct: 10, tipPct: 20, decimals: 2 });
    expect(r.food).toBe(40);
    expect(r.tax).toBe(4);
    expect(r.tip).toBe(8);
    expect(r.total).toBe(52);
    expect(r.people.map((p) => p.total)).toEqual([39, 13]);
    expect(r.people[0]).toEqual({ food: 30, tax: 3, tip: 6, total: 39 });
  });

  it('splits shared dishes evenly before working out the shares', () => {
    // A 12 starter shared by three: each carries 4 of it.
    const r = splitByOrder({ orders: [10, 20, 0], shared: 12, taxPct: 0, tipPct: 0, decimals: 2 });
    expect(r.people.map((p) => p.food)).toEqual([14, 24, 4]);
    expect(r.total).toBe(42);
  });

  it('rounds every column so the people add up to the bill', () => {
    const r = splitByOrder({ orders: [10, 10, 10], shared: 0, taxPct: 8.875, tipPct: 18, decimals: 2 });
    expect(sum(r.people.map((p) => p.total))).toBe(r.total);
    expect(sum(r.people.map((p) => p.tax))).toBe(r.tax);
    expect(sum(r.people.map((p) => p.tip))).toBe(r.tip);
  });

  it('refuses an empty table and negative orders', () => {
    expect(() => splitByOrder({ orders: [], shared: 0, taxPct: 0, tipPct: 0, decimals: 2 })).toThrow(/at least one/);
    expect(() => splitByOrder({ orders: [-5], shared: 0, taxPct: 0, tipPct: 0, decimals: 2 })).toThrow(/below zero/);
  });
});
