import { describe, expect, it } from 'vitest';
import { polygonCss, regularPolygon, starPolygon, CLIP_SHAPES } from './clip-path';

describe('polygonCss', () => {
  it('writes percentages rounded to one decimal', () => {
    expect(polygonCss([{ x: 50, y: 0 }, { x: 100, y: 100 }, { x: 0, y: 100 }])).toBe('polygon(50% 0%, 100% 100%, 0% 100%)');
    expect(polygonCss([{ x: 33.333, y: 66.666 }, { x: 0, y: 0 }, { x: 1, y: 1 }])).toBe('polygon(33.3% 66.7%, 0% 0%, 1% 1%)');
  });
});

describe('shapes', () => {
  it('a regular hexagon has six points on the box edge', () => {
    const h = regularPolygon(6);
    expect(h).toHaveLength(6);
    for (const p of h) {
      expect(p.x).toBeGreaterThanOrEqual(0);
      expect(p.x).toBeLessThanOrEqual(100);
    }
  });

  it('a five-point star alternates outer and inner points', () => {
    const s = starPolygon(5, 0.4);
    expect(s).toHaveLength(10);
    const d = (p: { x: number; y: number }) => Math.hypot(p.x - 50, p.y - 50);
    expect(d(s[0]!)).toBeGreaterThan(d(s[1]!));
  });

  it('every named shape has at least three points', () => {
    for (const s of CLIP_SHAPES) expect(s.points.length).toBeGreaterThanOrEqual(3);
  });
});
