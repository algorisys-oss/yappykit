import { describe, it, expect } from 'vitest';
import { fitScale, zoomIn, zoomOut, clampPan, pixelAt, zoomLabel, fileSize } from './zoom';

describe('fitScale', () => {
  it('shrinks a large image to fit the box on its tighter side', () => {
    expect(fitScale(4000, 3000, 800, 600)).toBeCloseTo(0.2, 5);
    expect(fitScale(1000, 3000, 800, 600)).toBeCloseTo(0.2, 5);
  });

  it('never enlarges a small image to fit, so a 64 px icon shows at 100%', () => {
    expect(fitScale(64, 48, 800, 600)).toBe(1);
  });
});

describe('zoomIn and zoomOut', () => {
  it('step along a fixed ladder', () => {
    expect(zoomIn(1)).toBe(1.5);
    expect(zoomOut(1)).toBe(0.75);
  });

  it('snap a fit scale that sits between steps to the next one each way', () => {
    expect(zoomIn(0.2)).toBe(0.25);
    expect(zoomOut(0.2)).toBe(0.1);
  });

  it('stop at the ends', () => {
    expect(zoomIn(32)).toBe(32);
    expect(zoomOut(0.05)).toBe(0.05);
  });
});

describe('clampPan', () => {
  it('centres an image smaller than the view', () => {
    expect(clampPan({ x: 99, y: -99 }, 100, 50, 400, 300)).toEqual({ x: 150, y: 125 });
  });

  it('keeps a larger image covering the view, never showing a gap at an edge', () => {
    // Content 1000 wide in a 400 view: x may run from -600 to 0.
    expect(clampPan({ x: 50, y: 0 }, 1000, 1000, 400, 300)).toEqual({ x: 0, y: 0 });
    expect(clampPan({ x: -900, y: -900 }, 1000, 1000, 400, 300)).toEqual({ x: -600, y: -700 });
  });
});

describe('pixelAt', () => {
  it('maps a point in the view back to the image pixel under it', () => {
    // Drawn at 4x, offset 10,20: view point 18,28 is 2 screen px into pixel 2,2.
    expect(pixelAt(18 + 2, 28 + 2, { x: 10, y: 20 }, 4, 64, 48)).toEqual({ x: 2, y: 2 });
  });

  it('is null off the image', () => {
    expect(pixelAt(5, 5, { x: 10, y: 20 }, 4, 64, 48)).toBeNull();
    expect(pixelAt(10 + 64 * 4, 30, { x: 10, y: 20 }, 4, 64, 48)).toBeNull();
  });
});

describe('labels', () => {
  it('shows zoom as a whole percentage', () => {
    expect(zoomLabel(0.2)).toBe('20%');
    expect(zoomLabel(1.5)).toBe('150%');
    expect(zoomLabel(0.0333)).toBe('3%');
  });

  it('shows a file size in bytes, KB or MB', () => {
    expect(fileSize(900)).toBe('900 bytes');
    expect(fileSize(5827)).toBe('5.7 KB');
    expect(fileSize(3 * 1024 * 1024)).toBe('3.00 MB');
  });
});
