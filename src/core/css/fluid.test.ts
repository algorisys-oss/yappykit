import { describe, it, expect } from 'vitest';
import { fluidClamp, fluidSizeAt, zoomToDouble } from './fluid';

const phoneToDesktop = { minSize: 16, maxSize: 20, minViewport: 375, maxViewport: 1280, root: 16 };

describe('fluidClamp', () => {
  it('writes a clamp() that keeps a rem term beside the vw term', () => {
    const f = fluidClamp(phoneToDesktop);
    expect(f.css).toBe('clamp(1rem, 0.8964rem + 0.442vw, 1.25rem)');
    expect(f.slopeVw).toBeCloseTo(0.44199, 5);
    expect(f.interceptPx).toBeCloseTo(14.34254, 5);
  });

  it('handles a size that shrinks as the screen grows', () => {
    const f = fluidClamp({ ...phoneToDesktop, minSize: 20, maxSize: 16 });
    expect(f.css).toBe('clamp(1rem, 1.3536rem - 0.442vw, 1.25rem)');
  });

  it('needs no clamp when both sizes are the same', () => {
    expect(fluidClamp({ ...phoneToDesktop, maxSize: 16 }).css).toBe('1rem');
  });

  it('follows the root size', () => {
    expect(fluidClamp({ ...phoneToDesktop, root: 10 }).css).toBe('clamp(1.6rem, 1.4343rem + 0.442vw, 2rem)');
  });

  it('refuses viewports in the wrong order and sizes of zero', () => {
    expect(() => fluidClamp({ ...phoneToDesktop, minViewport: 1280, maxViewport: 375 })).toThrow('narrower');
    expect(() => fluidClamp({ ...phoneToDesktop, minSize: 0 })).toThrow('more than zero');
  });
});

describe('fluidSizeAt', () => {
  it('hits both ends and holds outside them', () => {
    expect(fluidSizeAt(phoneToDesktop, 375)).toBeCloseTo(16, 9);
    expect(fluidSizeAt(phoneToDesktop, 1280)).toBeCloseTo(20, 9);
    expect(fluidSizeAt(phoneToDesktop, 827.5)).toBeCloseTo(18, 9);
    expect(fluidSizeAt(phoneToDesktop, 320)).toBe(16);
    expect(fluidSizeAt(phoneToDesktop, 1920)).toBe(20);
  });
});

describe('zoomToDouble', () => {
  it('finds the browser zoom that doubles the text at every screen width', () => {
    expect(zoomToDouble(phoneToDesktop)).toEqual({ passes: true, zoom: 2.5 });
  });

  it('doubles at 200% when the size does not change', () => {
    expect(zoomToDouble({ ...phoneToDesktop, maxSize: 16 })).toEqual({ passes: true, zoom: 2 });
  });

  it('fails when the largest size is far above the smallest', () => {
    expect(zoomToDouble({ minSize: 16, maxSize: 64, minViewport: 320, maxViewport: 1280, root: 16 })).toEqual({
      passes: false,
      zoom: null,
    });
  });
});
