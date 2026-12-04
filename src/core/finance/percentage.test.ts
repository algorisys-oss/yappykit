import { describe, it, expect } from 'vitest';
import { percentOf, whatPercent, percentChange, percentDifference } from './percentage';

describe('percentages', () => {
  it('finds X% of Y', () => {
    expect(percentOf(15, 80)).toBe(12);
    expect(percentOf(150, 40)).toBe(60);
  });

  it('finds what percent X is of Y', () => {
    expect(whatPercent(12, 80)).toBe(15);
    expect(() => whatPercent(5, 0)).toThrow(/zero/);
  });

  it('finds the change from A to B, against A', () => {
    expect(percentChange(80, 100)).toBe(25);
    expect(percentChange(100, 80)).toBe(-20);
    expect(() => percentChange(0, 5)).toThrow(/zero/);
  });

  it('uses the size of A when A is negative, so a rise reads as a rise', () => {
    expect(percentChange(-50, -25)).toBe(50);
  });

  it('finds the difference against the average of the two', () => {
    // |80 − 100| / 90 = 22.22%
    expect(percentDifference(80, 100)).toBeCloseTo(22.222, 3);
    expect(percentDifference(100, 80)).toBeCloseTo(22.222, 3);
    expect(percentDifference(0, 0)).toBe(0);
  });
});
