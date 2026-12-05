import { describe, it, expect } from 'vitest';
import { CAPTURE_PRESETS, MAX_CAPTURE_SIDE, MAX_CAPTURE_AREA, normalizeRect, captureSize, captureName } from './capture';

const A4 = { width: 595.28, height: 841.89 };
const whole = { x: 0, y: 0, ...A4 };

describe('presets', () => {
  it('are named for the outcome, in order of sharpness', () => {
    expect(CAPTURE_PRESETS.map((p) => p.label)).toEqual(['Screen', 'Slide (2x)', 'Print (300 DPI)']);
    expect(CAPTURE_PRESETS.map((p) => p.dpi)).toEqual([96, 192, 300]);
  });
});

describe('captureSize', () => {
  it('sizes a whole A4 page for each preset', () => {
    expect(captureSize(whole, 96)).toMatchObject({ width: 794, height: 1123, clamped: false });
    expect(captureSize(whole, 192)).toMatchObject({ width: 1587, height: 2245, clamped: false });
    expect(captureSize(whole, 300)).toMatchObject({ width: 2480, height: 3508, clamped: false });
  });

  it('sizes a region by its own area', () => {
    expect(captureSize({ x: 72, y: 72, width: 72, height: 36 }, 300)).toMatchObject({ width: 300, height: 150 });
  });

  it('shrinks a huge page under the side and area caps and says so', () => {
    const poster = { x: 0, y: 0, width: 3370, height: 2384 }; // A0 landscape
    const s = captureSize(poster, 300);
    expect(s.clamped).toBe(true);
    expect(Math.max(s.width, s.height)).toBeLessThanOrEqual(MAX_CAPTURE_SIDE);
    expect(s.width * s.height).toBeLessThanOrEqual(MAX_CAPTURE_AREA);
  });

  it('never returns a zero-sized image', () => {
    const s = captureSize({ x: 0, y: 0, width: 0.1, height: 0.1 }, 96);
    expect(s.width).toBeGreaterThanOrEqual(1);
    expect(s.height).toBeGreaterThanOrEqual(1);
  });
});

describe('normalizeRect', () => {
  it('orders the corners whichever way the drag went', () => {
    expect(normalizeRect(200, 300, 100, 100, A4)).toEqual({ x: 100, y: 100, width: 100, height: 200 });
  });

  it('clips the drag to the page', () => {
    expect(normalizeRect(-50, -50, 100, 100, A4)).toEqual({ x: 0, y: 0, width: 100, height: 100 });
    expect(normalizeRect(500, 800, 9999, 9999, A4)).toEqual({ x: 500, y: 800, width: 95.28, height: 41.89 });
  });

  it('treats a click or a tiny drag as no region', () => {
    expect(normalizeRect(100, 100, 101, 140, A4)).toBeNull();
    expect(normalizeRect(100, 100, 100, 100, A4)).toBeNull();
  });
});

describe('captureName', () => {
  it('names the page and marks a region', () => {
    expect(captureName('report.pdf', 3, false)).toBe('report-p3.png');
    expect(captureName('report.PDF', 3, true)).toBe('report-p3-region.png');
  });
});
