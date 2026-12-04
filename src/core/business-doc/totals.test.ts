import { describe, it, expect } from 'vitest';
import { computeTotals, type LineItem } from './totals';

const line = (quantity: number, unitPrice: number, taxRate = 0, discount = 0): LineItem => ({
  description: 'x',
  quantity,
  unitPrice,
  discount,
  taxRate,
});

describe('computeTotals', () => {
  it('adds simple lines and taxes them by rate', () => {
    // 3 x 120.00 at 20%, and 1 x 50.00 at 20%.
    const t = computeTotals([line(3000, 12000, 20000), line(1000, 5000, 20000)], 'document');
    expect(t.lines.map((l) => l.net)).toEqual([36000, 5000]);
    expect(t.subtotal).toBe(41000);
    expect(t.taxes).toEqual([{ rate: 20000, net: 41000, tax: 8200 }]);
    expect(t.tax).toBe(8200);
    expect(t.total).toBe(49200);
    expect(t.discount).toBe(0);
  });

  it('keeps one band per rate, highest rate first, zero-rated included', () => {
    const t = computeTotals([line(1000, 1000, 5000), line(1000, 2000, 20000), line(1000, 300, 0)], 'document');
    expect(t.taxes).toEqual([
      { rate: 20000, net: 2000, tax: 400 },
      { rate: 5000, net: 1000, tax: 50 },
      { rate: 0, net: 300, tax: 0 },
    ]);
    expect(t.total).toBe(3750);
  });

  it('rounds a fractional quantity times price half away from zero', () => {
    // 1.5 x 19.99 = 29.985 -> 29.99
    const t = computeTotals([line(1500, 1999)], 'document');
    expect(t.lines[0]!.net).toBe(2999);
  });

  it('applies a line discount before tax', () => {
    // 2 x 100.00 = 200.00, 12.5% off = 25.00, net 175.00, 10% tax = 17.50
    const t = computeTotals([line(2000, 10000, 10000, 12500)], 'document');
    expect(t.lines[0]).toMatchObject({ gross: 20000, discount: 2500, net: 17500 });
    expect(t.discount).toBe(2500);
    expect(t.gross).toBe(20000);
    expect(t.tax).toBe(1750);
    expect(t.total).toBe(19250);
  });

  it('per-line and per-document rounding can differ by a cent, and each is exact', () => {
    // Three lines of 0.10 at 15%: each line's tax is 0.015.
    const lines = [line(1000, 10, 15000), line(1000, 10, 15000), line(1000, 10, 15000)];
    // Per document: 15% of 0.30 = 0.045 -> 0.05.
    expect(computeTotals(lines, 'document').tax).toBe(5);
    // Per line: 0.015 -> 0.02, three times = 0.06.
    const perLine = computeTotals(lines, 'line');
    expect(perLine.lines.map((l) => l.tax)).toEqual([2, 2, 2]);
    expect(perLine.tax).toBe(6);
    expect(perLine.taxes).toEqual([{ rate: 15000, net: 30, tax: 6 }]);
  });

  it('handles a rate with three decimals', () => {
    // 8.875% of 100.00 = 8.875 -> 8.88
    expect(computeTotals([line(1000, 10000, 8875)], 'document').tax).toBe(888);
  });

  it('stays exact where floating point would drift', () => {
    // 0.1 + 0.2 in floats is 0.30000000000000004.
    const t = computeTotals([line(1000, 10), line(1000, 20)], 'document');
    expect(t.subtotal).toBe(30);
  });

  it('gives zeros for no lines', () => {
    const t = computeTotals([], 'document');
    expect(t).toMatchObject({ gross: 0, discount: 0, subtotal: 0, tax: 0, total: 0, taxes: [] });
  });

  it('refuses a document whose total is too large to keep exact', () => {
    expect(() => computeTotals([line(1_000_000_000, 99_999_999_999_99)], 'document')).toThrow(/too large/);
  });
});
