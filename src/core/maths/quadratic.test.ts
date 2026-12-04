import { describe, it, expect } from 'vitest';
import { solveQuadratic } from './quadratic';

describe('solving ax² + bx + c = 0', () => {
  it('finds two rational roots and the factored form', () => {
    const r = solveQuadratic(1, -5, 6);
    expect(r.kind).toBe('two-real');
    expect(r.discriminant).toBe(1);
    expect(r.roots).toEqual([3, 2]);
    expect(r.vertex).toEqual({ x: 2.5, y: -0.25 });
    expect(r.factored).toBe('(x − 3)(x − 2)');
  });

  it('factors with a leading coefficient', () => {
    expect(solveQuadratic(2, -3, -2).factored).toBe('(2x + 1)(x − 2)');
    expect(solveQuadratic(-1, 0, 4).factored).toBe('−(x − 2)(x + 2)');
  });

  it('finds one repeated root', () => {
    const r = solveQuadratic(1, 2, 1);
    expect(r.kind).toBe('one-real');
    expect(r.roots).toEqual([-1]);
    expect(r.factored).toBe('(x + 1)²');
  });

  it('gives irrational roots as decimals and exact surds, with no factored form', () => {
    const r = solveQuadratic(1, 0, -2);
    expect(r.kind).toBe('two-real');
    expect(r.roots[0]).toBeCloseTo(Math.SQRT2, 12);
    expect(r.exact).toBe('x = ±√2');
    expect(r.factored).toBeNull();
    expect(solveQuadratic(1, -2, -1).exact).toBe('x = 1 ± √2');
    expect(solveQuadratic(2, 2, -1).exact).toBe('x = (−1 ± √3) / 2');
  });

  it('gives complex roots as a ± bi', () => {
    const r = solveQuadratic(1, 2, 5);
    expect(r.kind).toBe('complex');
    expect(r.discriminant).toBe(-16);
    expect(r.complex).toEqual({ re: -1, im: 2 });
    expect(r.exact).toBe('x = −1 ± 2i');
  });

  it('says plainly when a is zero, and still solves the line', () => {
    const r = solveQuadratic(0, 2, -4);
    expect(r.kind).toBe('linear');
    expect(r.roots).toEqual([2]);
    expect(() => solveQuadratic(0, 0, 3)).toThrow(/no solution/);
    expect(() => solveQuadratic(0, 0, 0)).toThrow(/every x/);
  });

  it('avoids cancellation when b is large', () => {
    const r = solveQuadratic(1, 1e8, 1);
    expect(r.roots[1]).toBeCloseTo(-1e-8, 20);
  });
});
