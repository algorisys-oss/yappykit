import { describe, it, expect } from 'vitest';
import {
  gradientCss,
  gradientDeclarations,
  linearGradientLine,
  radialRadii,
  conicStartRadians,
  sortStops,
  type GradientSpec,
} from './gradient';

const stops = [
  { color: '#ff7a45', at: 0 },
  { color: '#3d5afe', at: 100 },
];

describe('gradientCss', () => {
  it('writes a linear gradient with its angle and stops', () => {
    expect(gradientCss({ kind: 'linear', angle: 90, stops })).toBe(
      'linear-gradient(90deg, #ff7a45 0%, #3d5afe 100%)',
    );
  });

  it('writes a radial gradient at its centre', () => {
    expect(gradientCss({ kind: 'radial', shape: 'circle', x: 30, y: 70, stops })).toBe(
      'radial-gradient(circle at 30% 70%, #ff7a45 0%, #3d5afe 100%)',
    );
  });

  it('writes a conic gradient with a start angle and centre', () => {
    expect(gradientCss({ kind: 'conic', angle: 45, x: 50, y: 50, stops })).toBe(
      'conic-gradient(from 45deg at 50% 50%, #ff7a45 0%, #3d5afe 100%)',
    );
  });

  it('writes a mesh as layered radial gradients that fade to transparent', () => {
    const spec: GradientSpec = {
      kind: 'mesh',
      base: '#ffffff',
      points: [
        { color: '#ff0000', x: 10, y: 20, size: 50 },
        { color: '#00ff00', x: 80, y: 90, size: 40 },
      ],
    };
    expect(gradientCss(spec)).toBe(
      'radial-gradient(at 10% 20%, #ff0000 0px, transparent 50%), radial-gradient(at 80% 90%, #00ff00 0px, transparent 40%)',
    );
    expect(gradientDeclarations(spec)).toBe(
      'background-color: #ffffff;\nbackground-image: radial-gradient(at 10% 20%, #ff0000 0px, transparent 50%), radial-gradient(at 80% 90%, #00ff00 0px, transparent 40%);',
    );
  });

  it('puts stops in order, because CSS clamps an out-of-order stop instead of sorting it', () => {
    const out = gradientCss({
      kind: 'linear',
      angle: 180,
      stops: [
        { color: 'red', at: 80 },
        { color: 'blue', at: 10 },
      ],
    });
    expect(out).toBe('linear-gradient(180deg, blue 10%, red 80%)');
  });

  it('gives a plain gradient a background-color fallback for old browsers', () => {
    expect(gradientDeclarations({ kind: 'linear', angle: 90, stops })).toBe(
      'background-color: #ff7a45;\nbackground-image: linear-gradient(90deg, #ff7a45 0%, #3d5afe 100%);',
    );
  });

  it('clamps stop positions into 0 to 100', () => {
    expect(sortStops([{ color: 'a', at: -5 }, { color: 'b', at: 140 }])).toEqual([
      { color: 'a', at: 0 },
      { color: 'b', at: 100 },
    ]);
  });
});

describe('canvas geometry, matching what CSS draws', () => {
  it('runs a 90deg line from the left edge to the right edge through the middle', () => {
    // 90deg is "to right": the line is the box's width long.
    const l = linearGradientLine(90, 200, 100);
    expect(l.x0).toBeCloseTo(0);
    expect(l.y0).toBeCloseTo(50);
    expect(l.x1).toBeCloseTo(200);
    expect(l.y1).toBeCloseTo(50);
  });

  it('runs a 0deg line from the bottom up', () => {
    const l = linearGradientLine(0, 200, 100);
    expect([l.x0, l.y0, l.x1, l.y1].map((n) => Math.round(n))).toEqual([100, 100, 100, 0]);
  });

  it('lengthens a diagonal line so the corners get the end colours', () => {
    // 45deg in a 100x100 square: |100 sin45| + |100 cos45| = 141.42
    const l = linearGradientLine(45, 100, 100);
    expect(Math.hypot(l.x1 - l.x0, l.y1 - l.y0)).toBeCloseTo(141.42, 1);
  });

  it('sizes a circle to the farthest corner, as CSS does by default', () => {
    // Centre at 25%,50% of 200x100: farthest corner is (200, 0) or (200,100): hypot(150, 50)
    expect(radialRadii('circle', 25, 50, 200, 100)).toEqual({ rx: Math.hypot(150, 50), ry: Math.hypot(150, 50) });
  });

  it('sizes an ellipse to the farthest corner, keeping the farthest-side ratio', () => {
    const r = radialRadii('ellipse', 50, 50, 200, 100);
    expect(r.rx).toBeCloseTo(100 * Math.SQRT2);
    expect(r.ry).toBeCloseTo(50 * Math.SQRT2);
  });

  it('turns a CSS conic start (0 = up) into a canvas start (0 = right)', () => {
    expect(conicStartRadians(0)).toBeCloseTo(-Math.PI / 2);
    expect(conicStartRadians(90)).toBeCloseTo(0);
  });
});
