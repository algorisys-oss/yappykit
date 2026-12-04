import { describe, it, expect } from 'vitest';
import { COMMON_RATIOS, nearestExact, solveAspect } from './aspect-fit';

describe('solveAspect', () => {
  it('finds the missing height from a width', () => {
    expect(solveAspect([16, 9], 'width', 1280)).toEqual({ width: 1280, height: 720, exact: true });
  });

  it('finds the missing width from a height', () => {
    expect(solveAspect([16, 9], 'height', 1080)).toEqual({ width: 1920, height: 1080, exact: true });
  });

  it('says when the answer is not a whole pixel', () => {
    expect(solveAspect([16, 9], 'width', 1000)).toEqual({ width: 1000, height: 562.5, exact: false });
  });

  it('works with a decimal ratio', () => {
    expect(solveAspect([1.91, 1], 'width', 1200).height).toBeCloseTo(628.27, 2);
  });

  it('refuses a side of zero', () => {
    expect(() => solveAspect([16, 9], 'width', 0)).toThrow('more than zero');
  });
});

describe('nearestExact', () => {
  it('gives the whole-pixel sizes either side', () => {
    expect(nearestExact([16, 9], 'width', 1000)).toEqual({
      below: { width: 992, height: 558 },
      above: { width: 1008, height: 567 },
    });
  });

  it('simplifies the ratio first', () => {
    expect(nearestExact([1920, 1080], 'height', 100)).toEqual({
      below: { width: 176, height: 99 },
      above: { width: 192, height: 108 },
    });
  });

  it('gives the size itself when it is already exact', () => {
    const n = nearestExact([16, 9], 'width', 1280);
    expect(n.below).toEqual({ width: 1280, height: 720 });
    expect(n.above).toEqual({ width: 1280, height: 720 });
  });
});

describe('COMMON_RATIOS', () => {
  it('lists each ratio with an example size that is exactly that ratio', () => {
    for (const r of COMMON_RATIOS) expect(r.example[0] * r.parts[1]).toBeCloseTo(r.example[1] * r.parts[0], 6);
  });
});
