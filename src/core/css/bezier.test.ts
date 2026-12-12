import { describe, expect, it } from 'vitest';
import { bezierCss, bezierAt, clampBezier, BEZIER_PRESETS } from './bezier';

describe('bezierCss', () => {
  it('names the CSS keywords and writes the rest as cubic-bezier()', () => {
    expect(bezierCss([0.25, 0.1, 0.25, 1])).toBe('ease');
    expect(bezierCss([0, 0, 1, 1])).toBe('linear');
    expect(bezierCss([0.42, 0, 0.58, 1])).toBe('ease-in-out');
    expect(bezierCss([0.68, -0.6, 0.32, 1.6])).toBe('cubic-bezier(0.68, -0.6, 0.32, 1.6)');
    expect(bezierCss([0.123456, 0, 0.5, 1])).toBe('cubic-bezier(0.12, 0, 0.5, 1)');
  });
});

describe('clampBezier', () => {
  it('keeps x within 0 to 1, which CSS requires, and leaves y free within reason', () => {
    expect(clampBezier([-0.2, 3, 1.4, -2])).toEqual([0, 2, 1, -1]);
  });
});

describe('bezierAt', () => {
  it('runs from (0,0) to (1,1)', () => {
    expect(bezierAt([0.25, 0.1, 0.25, 1], 0)).toEqual({ x: 0, y: 0 });
    expect(bezierAt([0.25, 0.1, 0.25, 1], 1)).toEqual({ x: 1, y: 1 });
  });
});

describe('presets', () => {
  it('are all valid curves', () => {
    for (const p of BEZIER_PRESETS) expect(clampBezier(p.value)).toEqual(p.value);
  });
});
