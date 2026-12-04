import { describe, it, expect } from 'vitest';
import { percentile, percentileReport, STANDARD_PERCENTILES } from './percentile';

// Expected values are the ones Excel's own documentation gives for each function.
describe('PERCENTILE.INC (inclusive)', () => {
  it('interpolates between ranks: PERCENTILE.INC({1,2,3,4}, 0.3) = 1.9', () => {
    expect(percentile([1, 2, 3, 4], 30, 'inclusive')).toBe(1.9);
  });
  it('gives the ends at P0 and P100', () => {
    expect(percentile([5, 1, 9], 0, 'inclusive')).toBe(1);
    expect(percentile([5, 1, 9], 100, 'inclusive')).toBe(9);
  });
  it('matches QUARTILE.INC({1,2,4,7,8,9,10,12}): Q1 3.5, Q3 9.25', () => {
    const data = [1, 2, 4, 7, 8, 9, 10, 12];
    expect(percentile(data, 25, 'inclusive')).toBe(3.5);
    expect(percentile(data, 75, 'inclusive')).toBe(9.25);
  });
  it('works for a single value', () => {
    expect(percentile([42], 90, 'inclusive')).toBe(42);
  });
});

describe('PERCENTILE.EXC (exclusive)', () => {
  it('matches QUARTILE.EXC({6,7,15,36,39,40,41,42,43,47,49}): Q1 15, Q3 43', () => {
    const data = [6, 7, 15, 36, 39, 40, 41, 42, 43, 47, 49];
    expect(percentile(data, 25, 'exclusive')).toBe(15);
    expect(percentile(data, 75, 'exclusive')).toBe(43);
    // The same data, inclusive: 25.5 and 42.5.
    expect(percentile(data, 25, 'inclusive')).toBe(25.5);
    expect(percentile(data, 75, 'inclusive')).toBe(42.5);
  });
  it('matches PERCENTILE.EXC({1,2,3,6,6,6,7,8,9}, 0.25) = 2.5', () => {
    expect(percentile([1, 2, 3, 6, 6, 6, 7, 8, 9], 25, 'exclusive')).toBe(2.5);
  });
  it('has no value outside 1/(n+1) to n/(n+1), as Excel returns #NUM!', () => {
    expect(percentile([1, 2, 3], 10, 'exclusive')).toBeNull();
    expect(percentile([1, 2, 3], 25, 'exclusive')).toBe(1);
    expect(percentile([1, 2, 3], 80, 'exclusive')).toBeNull();
  });
});

describe('the report', () => {
  const r = percentileReport([6, 7, 15, 36, 39, 40, 41, 42, 43, 47, 49], 'inclusive');
  it('gives quartiles, the IQR and the 1.5 x IQR fences', () => {
    expect(r.q1).toBe(25.5);
    expect(r.median).toBe(40);
    expect(r.q3).toBe(42.5);
    expect(r.iqr).toBe(17);
    expect(r.lowerFence).toBe(0);
    expect(r.upperFence).toBe(68);
    expect(r.outliers).toEqual([]);
  });
  it('lists the outliers outside the fences', () => {
    expect(percentileReport([1, 2, 3, 4, 5, 6, 7, 100], 'inclusive').outliers).toEqual([100]);
  });
  it('gives P10 to P90 in tens, then P95 and P99', () => {
    expect(STANDARD_PERCENTILES).toEqual([10, 20, 30, 40, 50, 60, 70, 80, 90, 95, 99]);
    expect(r.percentiles.map((p) => p.p)).toEqual(STANDARD_PERCENTILES);
    expect(r.percentiles[0]).toEqual({ p: 10, value: 7 });
  });
  it('rejects a percentile outside 0 to 100', () => {
    expect(() => percentile([1, 2], 101, 'inclusive')).toThrow('A percentile is between 0 and 100.');
  });
  it('needs at least one number', () => {
    expect(() => percentileReport([], 'inclusive')).toThrow('Enter at least one number.');
  });
});
