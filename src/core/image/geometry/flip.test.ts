import { describe, expect, it } from 'vitest';
import { flipPlan } from './flip';
import { applyMatrix } from './plan';

describe('flipPlan', () => {
  it('mirrors left to right and keeps the size', () => {
    const p = flipPlan(64, 48, 'horizontal');
    expect([p.width, p.height]).toEqual([64, 48]);
    const m = p.layers[0]!.matrix!;
    expect(applyMatrix(m, 0, 0)).toEqual({ x: 64, y: 0 });
    expect(applyMatrix(m, 64, 48)).toEqual({ x: 0, y: 48 });
  });
  it('turns upside down', () => {
    const m = flipPlan(64, 48, 'vertical').layers[0]!.matrix!;
    expect(applyMatrix(m, 0, 0)).toEqual({ x: 0, y: 48 });
    expect(applyMatrix(m, 64, 48)).toEqual({ x: 64, y: 0 });
  });
  it('draws the whole image once', () => {
    expect(flipPlan(10, 20, 'vertical').layers).toEqual([
      { image: 0, dest: { x: 0, y: 0, w: 10, h: 20 }, matrix: [1, 0, 0, -1, 0, 20] },
    ]);
  });
});
