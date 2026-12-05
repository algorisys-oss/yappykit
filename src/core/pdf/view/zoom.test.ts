import { describe, it, expect } from 'vitest';
import {
  MIN_ZOOM, MAX_ZOOM, MAX_CANVAS_SIDE, MAX_CANVAS_AREA, CSS_PER_PT,
  clampZoom, fitWidth, fitPage, stepZoom, deviceScale, parsePage, zoomLabel,
} from './zoom';

const A4 = { w: 595.28, h: 841.89 };

describe('zoom', () => {
  it('treats 100% as 96 CSS pixels per inch', () => {
    expect(CSS_PER_PT).toBeCloseTo(96 / 72, 9);
  });

  it('clamps to the supported range', () => {
    expect(clampZoom(0.01)).toBe(MIN_ZOOM);
    expect(clampZoom(99)).toBe(MAX_ZOOM);
    expect(clampZoom(1.3)).toBe(1.3);
    expect(clampZoom(Number.NaN)).toBe(1);
  });

  it('fits the page width to the space available', () => {
    // 794 CSS px is an A4 page at 100%, near enough.
    expect(fitWidth(A4.w, 793.7067)).toBeCloseTo(1, 3);
    expect(fitWidth(A4.w, 397)).toBeCloseTo(0.5, 2);
  });

  it('fits the whole page by its tighter side', () => {
    // Wide and short space: the height decides.
    expect(fitPage(A4.w, A4.h, 2000, 561.26)).toBeCloseTo(0.5, 2);
    // Narrow and tall space: the width decides.
    expect(fitPage(A4.w, A4.h, 397, 5000)).toBeCloseTo(0.5, 2);
  });

  it('never fits below or above the cap', () => {
    expect(fitWidth(A4.w, 10)).toBe(MIN_ZOOM);
    expect(fitWidth(A4.w, 100000)).toBe(MAX_ZOOM);
  });

  it('steps through the ladder from any value', () => {
    expect(stepZoom(1, 1)).toBe(1.25);
    expect(stepZoom(1, -1)).toBe(0.75);
    expect(stepZoom(1.1, 1)).toBe(1.25);
    expect(stepZoom(1.1, -1)).toBe(1);
    expect(stepZoom(MAX_ZOOM, 1)).toBe(MAX_ZOOM);
    expect(stepZoom(MIN_ZOOM, -1)).toBe(MIN_ZOOM);
  });

  it('labels zoom as a whole percent', () => {
    expect(zoomLabel(1)).toBe('100%');
    expect(zoomLabel(0.6667)).toBe('67%');
  });
});

describe('deviceScale', () => {
  it('multiplies by the pixel ratio when the canvas is small', () => {
    expect(deviceScale(1, 2, A4.w, A4.h)).toBe(2);
  });

  it('caps the longest side', () => {
    const s = deviceScale(8, 3, A4.w, A4.h);
    expect(A4.h * s).toBeLessThanOrEqual(MAX_CANVAS_SIDE + 0.001);
  });

  it('caps the area of a wide square-ish page', () => {
    const s = deviceScale(10, 1, 3000, 3000);
    expect(3000 * s * 3000 * s).toBeLessThanOrEqual(MAX_CANVAS_AREA + 1);
  });
});

describe('parsePage', () => {
  it('accepts a whole page number in range', () => {
    expect(parsePage('3', 4)).toBe(3);
    expect(parsePage(' 4 ', 4)).toBe(4);
  });

  it('rejects anything else', () => {
    expect(parsePage('0', 4)).toBeNull();
    expect(parsePage('5', 4)).toBeNull();
    expect(parsePage('2.5', 4)).toBeNull();
    expect(parsePage('two', 4)).toBeNull();
    expect(parsePage('', 4)).toBeNull();
  });
});
