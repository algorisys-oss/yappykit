import { describe, it, expect } from 'vitest';
import { paintRegions, nudge, fromPixels, newBox, blockSize, blurRadius, type Region } from './paint';

/** A w by h image where each pixel's red channel is its index, so leaks are traceable. */
function ramp(w: number, h: number) {
  const data = new Uint8ClampedArray(w * h * 4);
  for (let i = 0; i < w * h; i++) data.set([i % 256, (i * 7) % 256, (i * 13) % 256, 255], i * 4);
  return { data, width: w, height: h };
}
const pixel = (px: { data: Uint8ClampedArray; width: number }, x: number, y: number) => [...px.data.slice((y * px.width + x) * 4, (y * px.width + x) * 4 + 4)];

describe('paintRegions, solid', () => {
  it('replaces every pixel in the box with opaque black and leaves the rest alone', () => {
    const img = ramp(10, 10);
    const before = pixel(img, 0, 0);
    const regions: Region[] = [{ rect: { x: 0.2, y: 0.2, w: 0.3, h: 0.3 }, style: 'solid' }];
    const out = paintRegions({ ...img, regions });
    for (let y = 2; y < 5; y++) for (let x = 2; x < 5; x++) expect(pixel(out, x, y)).toEqual([0, 0, 0, 255]);
    expect(pixel(out, 0, 0)).toEqual(before);
    expect(pixel(out, 5, 5)).not.toEqual([0, 0, 0, 255]);
  });

  it('rounds the box outward, so no line of the original survives along an edge', () => {
    const img = ramp(10, 10);
    // 0.25 of 10 px is 2.5: the box must start at pixel 2, not 3.
    const out = paintRegions({ ...img, regions: [{ rect: { x: 0.25, y: 0.25, w: 0.5, h: 0.5 }, style: 'solid' }] });
    expect(pixel(out, 2, 2)).toEqual([0, 0, 0, 255]);
    expect(pixel(out, 7, 7)).toEqual([0, 0, 0, 255]);
  });
});

describe('paintRegions, pixelate', () => {
  it('makes each block one flat colour, the average of the pixels it covered', () => {
    const img = { data: new Uint8ClampedArray(4 * 4 * 4), width: 4, height: 4 };
    // Left half 0, right half 200, so a 4 px block averages to 100.
    for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) img.data.set([x < 2 ? 0 : 200, 0, 0, 255], (y * 4 + x) * 4);
    const out = paintRegions({ ...img, regions: [{ rect: { x: 0, y: 0, w: 1, h: 1 }, style: 'pixelate' }], block: 4 });
    for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) expect(pixel(out, x, y)).toEqual([100, 0, 0, 255]);
  });
});

describe('paintRegions, blur', () => {
  it('changes the pixels inside the box and none outside it', () => {
    const img = ramp(20, 20);
    const copy = new Uint8ClampedArray(img.data);
    const out = paintRegions({ ...img, regions: [{ rect: { x: 0.25, y: 0.25, w: 0.5, h: 0.5 }, style: 'blur' }] });
    expect(pixel(out, 10, 10)).not.toEqual([...copy.slice((10 * 20 + 10) * 4, (10 * 20 + 10) * 4 + 4)]);
    expect(pixel(out, 0, 0)).toEqual([...copy.slice(0, 4)]);
    expect(pixel(out, 19, 19)).toEqual([...copy.slice((19 * 20 + 19) * 4, (19 * 20 + 19) * 4 + 4)]);
  });
});

describe('strength', () => {
  it('scales the pixel block and blur radius with the box, with a floor', () => {
    expect(blockSize(400, 100)).toBe(34);
    expect(blockSize(20, 20)).toBe(8);
    expect(blurRadius(300, 120)).toBe(20);
    expect(blurRadius(20, 20)).toBe(6);
  });
});

describe('nudge', () => {
  const r = { x: 0.4, y: 0.4, w: 0.2, h: 0.2 };

  it('moves the box with the arrow keys', () => {
    expect(nudge(r, 'ArrowRight', false, 0.01).x).toBeCloseTo(0.41, 6);
    expect(nudge(r, 'ArrowUp', false, 0.01).y).toBeCloseTo(0.39, 6);
  });

  it('resizes from the bottom-right corner with Shift', () => {
    const grown = nudge(r, 'ArrowRight', true, 0.01);
    expect(grown.x).toBe(0.4);
    expect(grown.w).toBeCloseTo(0.21, 6);
    expect(nudge(r, 'ArrowUp', true, 0.01).h).toBeCloseTo(0.19, 6);
  });

  it('keeps the box inside the image', () => {
    expect(nudge({ x: 0.95, y: 0, w: 0.05, h: 0.1 }, 'ArrowRight', false, 0.1).x).toBeCloseTo(0.95, 6);
    expect(nudge({ x: 0, y: 0, w: 1, h: 0.1 }, 'ArrowRight', true, 0.1).w).toBe(1);
  });
});

describe('fromPixels and newBox', () => {
  it('turns typed pixel values into fractions, clamped to the image', () => {
    expect(fromPixels({ x: 16, y: 12, w: 32, h: 24 }, 64, 48)).toEqual({ x: 0.25, y: 0.25, w: 0.5, h: 0.5 });
    expect(fromPixels({ x: 60, y: 0, w: 32, h: 100 }, 64, 48)).toEqual({ x: 60 / 64, y: 0, w: 4 / 64, h: 1 });
  });

  it('places a new box in the middle, a quarter of each side', () => {
    expect(newBox(0)).toEqual({ x: 0.375, y: 0.375, w: 0.25, h: 0.25 });
  });

  it('offsets each further box so they do not stack exactly', () => {
    expect(newBox(1).x).toBeCloseTo(0.425, 6);
  });
});
