import { describe, expect, it } from 'vitest';
import { circlePlan, circleSource, clampView, nudgeView, outputSide } from './circle';

describe('circleSource', () => {
  it('takes the largest centred square at zoom 1', () => {
    expect(circleSource(64, 48, { cx: 0.5, cy: 0.5, zoom: 1 })).toEqual({ x: 8, y: 0, w: 48, h: 48 });
  });
  it('zooms in by shrinking the square', () => {
    expect(circleSource(64, 48, { cx: 0.5, cy: 0.5, zoom: 2 })).toEqual({ x: 20, y: 12, w: 24, h: 24 });
  });
  it('keeps the square inside the picture when the centre is near an edge', () => {
    expect(circleSource(64, 48, { cx: 0, cy: 1, zoom: 2 })).toEqual({ x: 0, y: 24, w: 24, h: 24 });
    expect(circleSource(64, 48, { cx: 1, cy: 0.5, zoom: 1 })).toEqual({ x: 16, y: 0, w: 48, h: 48 });
  });
});

describe('clampView and nudgeView', () => {
  it('moves the centre to where the square really sits', () => {
    expect(clampView(64, 48, { cx: 1, cy: 0.5, zoom: 1 })).toEqual({ cx: 40 / 64, cy: 0.5, zoom: 1 });
  });
  it('limits zoom to 1 up to 8', () => {
    expect(clampView(64, 48, { cx: 0.5, cy: 0.5, zoom: 0.2 }).zoom).toBe(1);
    expect(clampView(64, 48, { cx: 0.5, cy: 0.5, zoom: 20 }).zoom).toBe(8);
  });
  it('nudges by pixels of the source', () => {
    expect(nudgeView(64, 48, { cx: 0.5, cy: 0.5, zoom: 2 }, 4, -4)).toEqual({ cx: 36 / 64, cy: 20 / 48, zoom: 2 });
  });
});

describe('outputSide and circlePlan', () => {
  it('uses the source pixels for full size, or the chosen size', () => {
    expect(outputSide(48, null)).toBe(48);
    expect(outputSide(48, 400)).toBe(400);
  });
  it('draws the square into a circle', () => {
    expect(circlePlan(64, 48, { cx: 0.5, cy: 0.5, zoom: 1 }, null)).toEqual({
      width: 48,
      height: 48,
      clip: { kind: 'circle' },
      layers: [{ image: 0, src: { x: 8, y: 0, w: 48, h: 48 }, dest: { x: 0, y: 0, w: 48, h: 48 } }],
    });
    expect(circlePlan(64, 48, { cx: 0.5, cy: 0.5, zoom: 1 }, 400).width).toBe(400);
  });
});
