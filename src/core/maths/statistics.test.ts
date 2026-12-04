import { describe, it, expect } from 'vitest';
import { describeData, deviationWorking, display, MAX_NUMBERS_CHARS, readNumbers } from './statistics';

describe('display', () => {
  it('hides floating-point noise and keeps ten significant digits', () => {
    expect(display(0.1 + 0.2)).toBe('0.3');
    expect(display(32 / 7)).toBe('4.571428571');
    expect(display(5)).toBe('5');
    expect(display(-1234567.891)).toBe('-1234567.891');
  });
});

describe('reading numbers', () => {
  it('reads the list the way the average tool does', () => {
    expect(readNumbers('2, 4; 4\n4 5')).toEqual([2, 4, 4, 4, 5]);
  });
  it('refuses text past the cap', () => {
    expect(() => readNumbers('1 '.repeat(MAX_NUMBERS_CHARS))).toThrow(/up to 1 MB/);
  });
  it('says when there is nothing to read', () => {
    expect(() => readNumbers('  \n ')).toThrow('Enter at least one number.');
  });
});

describe('describing a dataset', () => {
  // The textbook set: mean 5, population SD exactly 2.
  const d = describeData([2, 4, 4, 4, 5, 5, 7, 9]);
  it('gives count, sum, mean, median, mode and range', () => {
    expect(d.count).toBe(8);
    expect(d.sum).toBe(40);
    expect(d.mean).toBe(5);
    expect(d.median).toBe(4.5);
    expect(d.modes).toEqual([4]);
    expect(d.min).toBe(2);
    expect(d.max).toBe(9);
    expect(d.range).toBe(7);
  });
  it('gives both variances and standard deviations', () => {
    expect(d.sumOfSquares).toBe(32);
    expect(d.populationVariance).toBe(4);
    expect(d.populationSd).toBe(2);
    expect(d.sampleVariance).toBeCloseTo(32 / 7, 12);
    expect(d.sampleSd).toBeCloseTo(2.138089935, 9);
  });
  it('leaves the sample figures empty for a single value', () => {
    const one = describeData([7]);
    expect(one.populationVariance).toBe(0);
    expect(one.sampleVariance).toBeNull();
    expect(one.sampleSd).toBeNull();
  });
  it('stays accurate for large values close together', () => {
    // A one-pass sum of squares loses everything here; two passes do not.
    const big = describeData([1e9 + 4, 1e9 + 7, 1e9 + 13, 1e9 + 16]);
    expect(big.sampleVariance).toBe(30);
  });
});

describe('the standard deviation working', () => {
  it('lists each deviation and its square', () => {
    const w = deviationWorking([1, 2, 3, 4]);
    expect(w.mean).toBe(2.5);
    expect(w.rows).toEqual([
      { x: 1, deviation: -1.5, square: 2.25 },
      { x: 2, deviation: -0.5, square: 0.25 },
      { x: 3, deviation: 0.5, square: 0.25 },
      { x: 4, deviation: 1.5, square: 2.25 },
    ]);
    expect(w.sumOfSquares).toBe(5);
    expect(w.populationVariance).toBe(1.25);
    expect(w.sampleVariance).toBeCloseTo(5 / 3, 12);
    expect(w.populationSd).toBeCloseTo(1.118033989, 9);
    expect(w.sampleSd).toBeCloseTo(1.290994449, 9);
  });
});
