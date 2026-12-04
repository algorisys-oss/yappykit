import { describe, it, expect } from 'vitest';
import { solveFor } from './proportion';

describe('solving a/b = c/d for the one missing term', () => {
  it('finds the fourth term by cross-multiplying', () => {
    const r = solveFor({ a: 3, b: 4, c: 6, d: null });
    expect(r.missing).toBe('d');
    expect(r.value).toBe(8);
    expect(r.steps).toEqual(['3/4 = 6/x', '3 × x = 4 × 6', '3x = 24', 'x = 24 ÷ 3 = 8']);
  });

  it('finds any of the other three', () => {
    expect(solveFor({ a: null, b: 4, c: 6, d: 8 }).value).toBe(3);
    expect(solveFor({ a: 3, b: null, c: 6, d: 8 }).value).toBe(4);
    expect(solveFor({ a: 3, b: 4, c: null, d: 8 }).value).toBe(6);
  });

  it('works with decimals and tidies floating-point noise', () => {
    const r = solveFor({ a: 0.1, b: 0.2, c: 0.3, d: null });
    expect(r.value).toBeCloseTo(0.6, 12);
    expect(r.steps.at(-1)).toBe('x = 0.06 ÷ 0.1 = 0.6');
  });

  it('needs exactly one blank', () => {
    expect(() => solveFor({ a: 3, b: 4, c: 6, d: 8 })).toThrow('Leave one box empty');
    expect(() => solveFor({ a: null, b: 4, c: null, d: 8 })).toThrow('Fill in three');
  });

  it('refuses a zero denominator and a zero it would have to divide by', () => {
    expect(() => solveFor({ a: 3, b: 0, c: 6, d: null })).toThrow('b cannot be 0');
    expect(() => solveFor({ a: 0, b: 4, c: 6, d: null })).toThrow('no value of x');
  });
});
