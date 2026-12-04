import { describe, expect, it } from 'vitest';
import { isQuarterTurn, normalizeAngle, rotatePlan, rotatedSize } from './rotate';
import { applyMatrix } from './plan';

const corners = (w: number, h: number) => [[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]] as const;

describe('normalizeAngle', () => {
  it('folds any angle into 0 up to 360', () => {
    expect(normalizeAngle(-90)).toBe(270);
    expect(normalizeAngle(450)).toBe(90);
    expect(normalizeAngle(360)).toBe(0);
    expect(normalizeAngle(12.5)).toBe(12.5);
  });
  it('knows a quarter turn', () => {
    expect(isQuarterTurn(-90)).toBe(true);
    expect(isQuarterTurn(180)).toBe(true);
    expect(isQuarterTurn(45)).toBe(false);
  });
});

describe('rotatedSize', () => {
  it('swaps the sides on a quarter turn, whatever the fit', () => {
    expect(rotatedSize(64, 48, 90, 'expand')).toEqual({ width: 48, height: 64 });
    expect(rotatedSize(64, 48, 270, 'crop')).toEqual({ width: 48, height: 64 });
    expect(rotatedSize(64, 48, 180, 'crop')).toEqual({ width: 64, height: 48 });
    expect(rotatedSize(64, 48, 0, 'expand')).toEqual({ width: 64, height: 48 });
  });
  it('grows the canvas to the rotated bounds', () => {
    // 100 × 100 at 45°: the diagonal, 141.42, rounded up so no corner is cut.
    expect(rotatedSize(100, 100, 45, 'expand')).toEqual({ width: 142, height: 142 });
    // 64 × 48 at 30°: 64 cos30 + 48 sin30 = 79.43, 64 sin30 + 48 cos30 = 73.57.
    expect(rotatedSize(64, 48, 30, 'expand')).toEqual({ width: 80, height: 74 });
  });
  it('crops to the largest rectangle of the same shape with no blank corners', () => {
    // A square at 45° keeps 1/√2 of its side: 70.71.
    expect(rotatedSize(100, 100, 45, 'crop')).toEqual({ width: 70, height: 70 });
    // k = min(64 / 79.43, 48 / 73.57) = 0.6524.
    expect(rotatedSize(64, 48, 30, 'crop')).toEqual({ width: 41, height: 31 });
    expect(rotatedSize(64, 48, -30, 'crop')).toEqual({ width: 41, height: 31 });
  });
});

describe('rotatePlan', () => {
  it('puts every corner of a quarter-turned image exactly on the canvas edge', () => {
    const p = rotatePlan(64, 48, 90, 'expand');
    expect([p.width, p.height]).toEqual([48, 64]);
    const pts = corners(64, 48).map(([x, y]) => applyMatrix(p.layers[0]!.matrix!, x, y));
    expect(pts.map((q) => [Math.round(q.x), Math.round(q.y)])).toEqual([[48, 0], [48, 64], [0, 64], [0, 0]]);
  });
  it('turns clockwise', () => {
    const m = rotatePlan(64, 48, 90, 'expand').layers[0]!.matrix!;
    // The top-left corner of the source ends top-right.
    const q = applyMatrix(m, -32, -24);
    expect([Math.round(q.x), Math.round(q.y)]).toEqual([48, 0]);
  });
  it('keeps every corner inside the grown canvas at any angle', () => {
    const p = rotatePlan(64, 48, 30, 'expand');
    for (const [x, y] of corners(64, 48)) {
      const q = applyMatrix(p.layers[0]!.matrix!, x, y);
      expect(q.x).toBeGreaterThanOrEqual(-1e-9);
      expect(q.x).toBeLessThanOrEqual(p.width);
      expect(q.y).toBeGreaterThanOrEqual(-1e-9);
      expect(q.y).toBeLessThanOrEqual(p.height);
    }
  });
  it('covers every pixel of the cropped canvas with the image', () => {
    const p = rotatePlan(64, 48, 30, 'crop');
    const m = p.layers[0]!.matrix!;
    // Invert the rotation for each output corner and check it lands inside the source.
    const c = m[0];
    const s = m[1];
    for (const [ox, oy] of [[0, 0], [p.width, 0], [0, p.height], [p.width, p.height]] as const) {
      const dx = ox - m[4];
      const dy = oy - m[5];
      const x = c * dx + s * dy;
      const y = -s * dx + c * dy;
      expect(Math.abs(x)).toBeLessThanOrEqual(32);
      expect(Math.abs(y)).toBeLessThanOrEqual(24);
    }
  });
  it('fills behind the picture only when asked', () => {
    expect(rotatePlan(10, 10, 45, 'expand').background).toBeUndefined();
    expect(rotatePlan(10, 10, 45, 'expand', '#ffffff').background).toBe('#ffffff');
  });
});
