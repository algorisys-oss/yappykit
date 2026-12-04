import { describe, it, expect } from 'vitest';
import { weightedReport, MAX_PAIRS_CHARS } from './weighted';

describe('weighted average report', () => {
  it('weights each value and lists its share of the total weight', () => {
    const r = weightedReport('90 20\n75 30\n82 50');
    expect(r.mean).toBeCloseTo(81.5, 12);
    expect(r.totalWeight).toBe(100);
    expect(r.plainMean).toBeCloseTo(82.33333333, 6);
    expect(r.rows).toEqual([
      { value: 90, weight: 20, product: 1800, share: 0.2 },
      { value: 75, weight: 30, product: 2250, share: 0.3 },
      { value: 82, weight: 50, product: 4100, share: 0.5 },
    ]);
    expect(r.sumOfProducts).toBe(8150);
  });
  it('reads weights written as percentages', () => {
    expect(weightedReport('90 20%\n75, 30%\n82\t50 %').mean).toBeCloseTo(81.5, 12);
  });
  it('does not need weights that add up to 100', () => {
    expect(weightedReport('4 3\n3 4').mean).toBeCloseTo(24 / 7, 12);
  });
  it('names the line it cannot read', () => {
    expect(() => weightedReport('90 20\n75')).toThrow('Line 2 needs a value and a weight.');
  });
  it('refuses an empty box and weights that add up to zero', () => {
    expect(() => weightedReport('  \n ')).toThrow('Enter at least one value and weight.');
    expect(() => weightedReport('5 1\n6 -1')).toThrow(/add up to 0/);
  });
  it('caps the input with an honest message', () => {
    expect(() => weightedReport('1 1\n'.repeat(MAX_PAIRS_CHARS / 4 + 1))).toThrow(/up to 1 MB/);
  });
});
