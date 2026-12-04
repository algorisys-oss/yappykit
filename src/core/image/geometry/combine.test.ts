import { describe, expect, it } from 'vitest';
import { combineLayout, combinePlan } from './combine';

describe('combineLayout', () => {
  it('puts two pictures side by side', () => {
    expect(combineLayout([{ width: 64, height: 48 }, { width: 64, height: 48 }], { direction: 'row', gap: 0 })).toEqual({
      width: 128,
      height: 48,
      boxes: [{ x: 0, y: 0, w: 64, h: 48 }, { x: 64, y: 0, w: 64, h: 48 }],
      scale: 1,
    });
  });
  it('matches heights to the shortest, so nothing is enlarged', () => {
    const l = combineLayout([{ width: 100, height: 100 }, { width: 64, height: 48 }], { direction: 'row', gap: 10 });
    expect(l).toMatchObject({ width: 48 + 10 + 64, height: 48 });
    expect(l.boxes[1]).toEqual({ x: 58, y: 0, w: 64, h: 48 });
  });
  it('stacks and matches widths', () => {
    const l = combineLayout([{ width: 64, height: 48 }, { width: 32, height: 32 }], { direction: 'column', gap: 4 });
    expect(l).toMatchObject({ width: 32, height: 24 + 4 + 32 });
    expect(l.boxes).toEqual([{ x: 0, y: 0, w: 32, h: 24 }, { x: 0, y: 28, w: 32, h: 32 }]);
  });
  it('scales the whole layout down past the cap and says by how much', () => {
    const l = combineLayout(
      [{ width: 6000, height: 4000 }, { width: 6000, height: 4000 }, { width: 6000, height: 4000 }],
      { direction: 'row', gap: 0 },
    );
    expect(l.width).toBeLessThanOrEqual(16_000);
    expect(l.width * l.height).toBeLessThanOrEqual(40_000_000);
    expect(l.scale).toBeLessThan(1);
    expect(l.boxes[2]!.x + l.boxes[2]!.w).toBe(l.width);
  });
  it('needs at least two pictures', () => {
    expect(() => combineLayout([{ width: 1, height: 1 }], { direction: 'row', gap: 0 })).toThrow(/two/);
  });
});

describe('combinePlan', () => {
  it('draws each image into its box over the background', () => {
    const p = combinePlan([{ width: 64, height: 48 }, { width: 64, height: 48 }], { direction: 'row', gap: 0 }, '#fff');
    expect(p.background).toBe('#fff');
    expect(p.layers.map((l) => l.image)).toEqual([0, 1]);
  });
});
