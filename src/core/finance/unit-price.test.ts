import { describe, it, expect } from 'vitest';
import { comparePacks, UNITS } from './unit-price';

describe('unit price', () => {
  it('normalises grams and kilograms to price per kilogram', () => {
    const r = comparePacks([
      { price: 3.5, size: 500, unit: 'g' },
      { price: 6, size: 1, unit: 'kg' },
    ]);
    expect(r.packs[0]!.perBase).toBeCloseTo(7, 10);
    expect(r.packs[1]!.perBase).toBeCloseTo(6, 10);
    expect(r.cheapest).toBe(1);
    expect(r.base).toBe('kg');
    // The first is 16.67% dearer per kilogram than the best.
    expect(r.packs[0]!.overBestPct).toBeCloseTo(16.667, 2);
  });

  it('converts ounces and pounds to kilograms', () => {
    const r = comparePacks([
      { price: 4, size: 16, unit: 'oz' },
      { price: 4, size: 1, unit: 'lb' },
    ]);
    expect(r.packs[0]!.perBase).toBeCloseTo(r.packs[1]!.perBase, 10);
    expect(r.packs[1]!.perBase).toBeCloseTo(4 / 0.45359237, 6);
  });

  it('compares millilitres, litres and US fluid ounces as volume', () => {
    const r = comparePacks([
      { price: 1.2, size: 330, unit: 'ml' },
      { price: 2, size: 1.5, unit: 'l' },
      { price: 1, size: 12, unit: 'floz' },
    ]);
    expect(r.base).toBe('l');
    expect(r.cheapest).toBe(1);
  });

  it('refuses to compare weight with volume', () => {
    expect(() => comparePacks([
      { price: 1, size: 1, unit: 'kg' },
      { price: 1, size: 1, unit: 'l' },
    ])).toThrow(/weight.*volume|cannot compare/i);
  });

  it('counts pieces', () => {
    const r = comparePacks([
      { price: 3, size: 6, unit: 'piece' },
      { price: 5, size: 12, unit: 'piece' },
    ]);
    expect(r.cheapest).toBe(1);
    expect(r.packs[0]!.perBase).toBe(0.5);
  });

  it('marks every pack that ties for cheapest', () => {
    const r = comparePacks([
      { price: 2, size: 1, unit: 'kg' },
      { price: 1, size: 500, unit: 'g' },
    ]);
    expect(r.tied).toEqual([0, 1]);
  });

  it('lists the units it knows', () => {
    expect(UNITS.map((u) => u.id)).toEqual(expect.arrayContaining(['g', 'kg', 'oz', 'lb', 'ml', 'l', 'floz', 'piece']));
  });
});
