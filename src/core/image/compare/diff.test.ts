import { describe, it, expect } from 'vitest';
import { diffPixels, planCompare, diffSummary, MAX_COMPARE_PIXELS, type Pixels } from './diff';

/** A w by h image filled with one colour. */
function solid(w: number, h: number, rgba: [number, number, number, number]): Pixels {
  const data = new Uint8ClampedArray(w * h * 4);
  for (let i = 0; i < w * h; i++) data.set(rgba, i * 4);
  return { data, width: w, height: h };
}

describe('diffPixels', () => {
  it('finds no difference between an image and itself', () => {
    const a = solid(4, 3, [10, 20, 30, 255]);
    const r = diffPixels({ a, b: solid(4, 3, [10, 20, 30, 255]), tolerance: 0 });
    expect(r.differing).toBe(0);
    expect(r.total).toBe(12);
  });

  it('counts each pixel that changed, once, whichever channel moved', () => {
    const a = solid(4, 3, [10, 20, 30, 255]);
    const b = solid(4, 3, [10, 20, 30, 255]);
    b.data[0] = 11; // pixel 0: red
    b.data[4 * 5 + 2] = 0; // pixel 5: blue
    b.data[4 * 7 + 3] = 254; // pixel 7: alpha only
    b.data[4 * 9 + 0] = 0;
    b.data[4 * 9 + 1] = 0; // pixel 9: two channels, still one pixel
    const r = diffPixels({ a, b, tolerance: 0 });
    expect(r.differing).toBe(4);
  });

  it('ignores a change no larger than the tolerance', () => {
    // The point of a tolerance: a re-encode nudges values by a step or two
    // without anything a person could see.
    const a = solid(2, 1, [100, 100, 100, 255]);
    const b = solid(2, 1, [100, 100, 100, 255]);
    b.data[0] = 103;
    b.data[4] = 104;
    expect(diffPixels({ a, b, tolerance: 3 }).differing).toBe(1);
    expect(diffPixels({ a, b, tolerance: 4 }).differing).toBe(0);
  });

  it('paints changed pixels in the highlight and the rest as faded grey of the first image', () => {
    const a = solid(2, 1, [200, 200, 200, 255]);
    const b = solid(2, 1, [200, 200, 200, 255]);
    b.data[4] = 0;
    const { mask } = diffPixels({ a, b, tolerance: 0 });
    expect([...mask.slice(4, 8)]).toEqual([255, 0, 0, 255]);
    // Unchanged: a light grey, fully opaque, so the red reads against it.
    expect(mask[3]).toBe(255);
    expect(mask[0]).toBe(mask[1]);
    expect(mask[0]).toBeGreaterThan(200);
  });

  it('refuses images of different sizes, since the caller must plan the overlap first', () => {
    expect(() => diffPixels({ a: solid(2, 2, [0, 0, 0, 255]), b: solid(3, 2, [0, 0, 0, 255]), tolerance: 0 })).toThrow();
  });
});

describe('planCompare', () => {
  it('uses the full size when both images match', () => {
    expect(planCompare(640, 480, 640, 480, 'overlap')).toEqual({ width: 640, height: 480, sameSize: true, scaleB: false });
  });

  it('compares only the shared top-left area in overlap mode', () => {
    expect(planCompare(640, 480, 600, 500, 'overlap')).toEqual({ width: 600, height: 480, sameSize: false, scaleB: false });
  });

  it('scales the second image to the first in scale mode', () => {
    expect(planCompare(640, 480, 1280, 960, 'scale')).toEqual({ width: 640, height: 480, sameSize: false, scaleB: true });
  });

  it('keeps the work under the pixel cap by shrinking both, keeping the shape', () => {
    const p = planCompare(8000, 6000, 8000, 6000, 'overlap');
    expect(p.width * p.height).toBeLessThanOrEqual(MAX_COMPARE_PIXELS);
    expect(p.width / p.height).toBeCloseTo(8000 / 6000, 2);
  });
});

describe('diffSummary', () => {
  it('says so plainly when nothing differs', () => {
    expect(diffSummary(0, 3072)).toBe('0 pixels differ. The two images are identical at this size.');
  });

  it('counts with separators and a one-decimal share', () => {
    expect(diffSummary(1204, 301000)).toBe('1,204 pixels differ, 0.4% of 301,000.');
  });

  it('does not round a real difference down to 0%', () => {
    expect(diffSummary(1, 2_000_000)).toBe('1 pixel differs, under 0.1% of 2,000,000.');
  });
});
