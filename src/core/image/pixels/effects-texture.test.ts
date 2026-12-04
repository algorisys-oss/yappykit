import { describe, it, expect } from 'vitest';
import { rasterOf, type Raster } from './raster';
import { blur, grayscale, invert } from './effects';
import { seededRandom } from '../../css/blob';
import { GRAIN_SEED, dotArea, dotRadius, edges, emboss, grain, halftone, pixelate, sketch } from './effects-texture';
import { applyEffect } from './registry';

/** One row of pixels, each [r, g, b, a]. */
const row = (...px: number[][]): Raster => rasterOf(px.length, 1, px.flat());
const greyRow = (...v: number[]) => row(...v.map((x) => [x, x, x, 255]));
const flat = (w: number, h: number, px: number[]) => rasterOf(w, h, Array.from({ length: w * h }, () => px).flat());
const pixels = (r: Raster) => {
  const out: number[][] = [];
  for (let i = 0; i < r.data.length; i += 4) out.push([...r.data.subarray(i, i + 4)]);
  return out;
};
const reds = (r: Raster) => pixels(r).map((p) => p[0]!);

describe('emboss', () => {
  it('lights slopes that face the light and adds mid-grey', () => {
    // Light from the left: 128 + (right neighbour - left neighbour), edges repeat.
    // 0: 30 - 0 = 30; 1: 60 - 0 = 60; 2: 60 - 30 = 30
    expect(reds(emboss(greyRow(0, 30, 60), 'left', 1, 1))).toEqual([158, 188, 158]);
  });

  it('flips with the light, and scales with depth', () => {
    expect(reds(emboss(greyRow(0, 30, 60), 'right', 1, 1))).toEqual([98, 68, 98]);
    expect(reds(emboss(greyRow(0, 30, 60), 'left', 2, 1))).toEqual([188, 248, 188]);
  });

  it('weighs the three taps on the lit side, diagonals included', () => {
    // Top-left light on a 2x2 [[0, 30], [30, 60]]: lit taps (1,0) (0,1) (1,1), shadow taps (-1,0) (0,-1) (-1,-1).
    // At (0,0) with edges repeated: lit 30 + 30 + 60, shadow 0 + 0 + 0, so 128 + 120 / 3 = 168.
    const r = rasterOf(2, 2, [0, 0, 0, 255, 30, 30, 30, 255, 30, 30, 30, 255, 60, 60, 60, 255]);
    expect(reds(emboss(r, 'top-left', 1, 1))[0]).toBe(168);
  });

  it('gives flat areas mid-grey, greys colour by luma and keeps alpha', () => {
    expect(pixels(emboss(row([200, 10, 90, 255], [200, 10, 90, 7]), 'top', 1, 1))).toEqual([
      [128, 128, 128, 255],
      [128, 128, 128, 7],
    ]);
  });

  it('reaches further with a wider step', () => {
    // Step 2: pixel 1 compares pixel 3 (60) with pixel -1, repeated as pixel 0 (0).
    expect(reds(emboss(greyRow(0, 0, 0, 60, 60), 'left', 1, 1))).toEqual([128, 128, 188, 188, 128]);
    expect(reds(emboss(greyRow(0, 0, 0, 60, 60), 'left', 1, 2))).toEqual([128, 188, 188, 188, 188]);
  });
});

describe('edges', () => {
  it('is the Sobel magnitude over 4, light on black', () => {
    // gx at pixel 1 = (1 + 2 + 1) x (40 - 0) = 160, over 4 is 40
    expect(reds(edges(greyRow(0, 0, 40, 40), 'light-on-black', 1, 1))).toEqual([0, 40, 40, 0]);
    expect(reds(edges(greyRow(0, 0, 40, 40), 'light-on-black', 2, 1))).toEqual([0, 80, 80, 0]);
  });

  it('draws dark lines on white', () => {
    expect(reds(edges(greyRow(0, 0, 40, 40), 'dark-on-white', 1, 1))).toEqual([255, 215, 215, 255]);
  });

  it('combines both directions', () => {
    // At (0,0) of [[0, 40], [40, 40]]: gx = gy = 40 + 80 = 120, so sqrt(2) x 120 / 4 = 42.4
    const r = rasterOf(2, 2, [0, 0, 0, 255, 40, 40, 40, 255, 40, 40, 40, 255, 40, 40, 40, 255]);
    expect(reds(edges(r, 'light-on-black', 1, 1))[0]).toBe(42);
  });

  it('keeps each channel in colour mode', () => {
    const r = row([0, 0, 0, 255], [0, 0, 0, 255], [40, 100, 0, 255], [40, 100, 0, 90]);
    expect(pixels(edges(r, 'colour', 1, 1))).toEqual([
      [0, 0, 0, 255],
      [40, 100, 0, 255],
      [40, 100, 0, 255],
      [0, 0, 0, 90],
    ]);
  });

  it('draws thicker lines with a wider step', () => {
    expect(reds(edges(greyRow(0, 0, 0, 40, 40, 40), 'light-on-black', 1, 2))).toEqual([0, 40, 40, 40, 40, 0]);
  });
});

describe('grain', () => {
  const expected = (w: number, h: number, base: number, strength: number) => {
    const out: number[] = [];
    for (let y = 0; y < h; y++) {
      const next = seededRandom(`${GRAIN_SEED}:${y}`);
      for (let x = 0; x < w; x++) out.push(Math.round(base + (next() * 2 - 1) * strength));
    }
    return out;
  };

  it('shifts every channel of a pixel by the same seeded amount', () => {
    const out = grain(flat(3, 2, [128, 128, 128, 255]), 20, 1);
    const want = expected(3, 2, 128, 20);
    expect(pixels(out)).toEqual(want.map((v) => [v, v, v, 255]));
    expect(new Set(want).size).toBeGreaterThan(1);
  });

  it('gives the same grain every time', () => {
    const src = flat(5, 4, [90, 120, 200, 255]);
    expect([...grain(src, 30, 1.5).data]).toEqual([...grain(src, 30, 1.5).data]);
  });

  it('blends between grain points when the grain is bigger than a pixel', () => {
    const next = seededRandom(`${GRAIN_SEED}:0`);
    const a = next() * 2 - 1;
    const b = next() * 2 - 1;
    // Pixel 1 sits half way between grain points 0 and 1.
    expect(reds(grain(greyRow(128, 128), 20, 2))).toEqual([Math.round(128 + a * 20), Math.round(128 + ((a + b) / 2) * 20)]);
  });

  it('keeps alpha and changes nothing at zero strength', () => {
    const src = row([10, 20, 30, 40]);
    expect(pixels(grain(src, 0, 1))).toEqual([[10, 20, 30, 40]]);
    expect(pixels(grain(src, 50, 1))[0]![3]).toBe(40);
  });
});

describe('pixelate', () => {
  it('fills each block with its average colour', () => {
    const r = rasterOf(4, 2, [
      0, 0, 0, 255, 100, 0, 0, 255, 10, 10, 10, 255, 10, 10, 10, 255,
      200, 0, 0, 255, 100, 0, 0, 255, 10, 10, 10, 255, 30, 30, 30, 255,
    ]);
    expect(pixels(pixelate(r, 2))).toEqual([
      [100, 0, 0, 255], [100, 0, 0, 255], [15, 15, 15, 255], [15, 15, 15, 255],
      [100, 0, 0, 255], [100, 0, 0, 255], [15, 15, 15, 255], [15, 15, 15, 255],
    ]);
  });

  it('averages colour by alpha, so a transparent pixel adds no colour', () => {
    expect(pixels(pixelate(row([255, 0, 0, 255], [0, 0, 255, 0]), 2))).toEqual([
      [255, 0, 0, 128],
      [255, 0, 0, 128],
    ]);
  });

  it('lets the last block be smaller', () => {
    expect(reds(pixelate(greyRow(0, 100, 7), 2))).toEqual([50, 50, 7]);
  });
});

describe('halftone', () => {
  it('sizes a dot so its area is the darkness of its cell', () => {
    expect(dotRadius(0.2, 4)).toBeCloseTo(Math.sqrt(3.2 / Math.PI), 10);
    for (const d of [0.05, 0.3, 0.7, 0.85, 0.95]) expect(dotArea(dotRadius(d, 10), 10)).toBeCloseTo(d, 6);
    // Past a circle touching the cell sides the dot is clipped by the cell, and fills it at 1.
    expect(dotArea(5 * Math.SQRT2, 10)).toBeCloseTo(1, 10);
  });

  it('draws an anti-aliased round dot in a 4 px cell', () => {
    // Grey 204 is darkness 0.2: radius 1.009. The middle four pixels are 0.707 from the centre,
    // so 0.802 covered: 255 x 0.198 = 50. Every other pixel is further out than the dot.
    const out = halftone(flat(4, 4, [204, 204, 204, 255]), 'mono', 4, [0]);
    expect(reds(out)).toEqual([255, 255, 255, 255, 255, 50, 50, 255, 255, 50, 50, 255, 255, 255, 255, 255]);
  });

  it('leaves white paper white and fills black solid', () => {
    expect(new Set(reds(halftone(flat(6, 6, [255, 255, 255, 255]), 'mono', 3, [45])))).toEqual(new Set([255]));
    expect(new Set(reds(halftone(flat(6, 6, [0, 0, 0, 255]), 'mono', 3, [45])))).toEqual(new Set([0]));
  });

  it('keeps the ink area equal to the darkness, on both sides of the point where dots touch', () => {
    for (const grey of [179, 26]) {
      const out = halftone(flat(40, 40, [grey, grey, grey, 255]), 'mono', 40, [0]);
      const ink = reds(out).reduce((s, v) => s + (255 - v) / 255, 0);
      expect(ink / 1600).toBeCloseTo(1 - grey / 255, 2);
    }
  });

  it('splits colour into cyan, magenta, yellow and black dots', () => {
    const screens = [0, 0, 0, 0];
    expect(pixels(halftone(flat(3, 3, [255, 0, 0, 255]), 'cmyk', 3, screens))[4]).toEqual([255, 0, 0, 255]);
    expect(pixels(halftone(flat(3, 3, [0, 0, 0, 255]), 'cmyk', 3, screens))[4]).toEqual([0, 0, 0, 255]);
    expect(pixels(halftone(flat(3, 3, [255, 255, 255, 9]), 'cmyk', 3, screens))[4]).toEqual([255, 255, 255, 9]);
  });
});

describe('sketch', () => {
  it('is grey divided by the inverse of its blurred negative (colour dodge)', () => {
    const src = row([0, 0, 0, 255], [90, 90, 90, 255], [200, 200, 200, 255], [200, 200, 200, 255], [200, 200, 200, 255]);
    const g = reds(grayscale(src, 1));
    const b = reds(blur(invert(grayscale(src, 1), 'colour'), 1));
    const want = g.map((v, i) => (b[i]! >= 255 ? 255 : Math.round(Math.min(255, (v * 255) / (255 - b[i]!)))));
    expect(reds(sketch(src, 1, 1))).toEqual(want);
    expect(want[0]).toBe(0);
    expect(want[4]).toBe(255);
    expect(want[1]).toBeLessThan(255);
  });

  it('turns flat areas white and darkens lines with depth', () => {
    expect(reds(sketch(greyRow(100, 100, 100), 2, 1))).toEqual([255, 255, 255]);
    const src = greyRow(0, 90, 200, 200, 200);
    const b = reds(blur(invert(src, 'colour'), 1))[1]!;
    const dodged = (90 * 255) / (255 - b);
    expect(reds(sketch(src, 1, 1))[1]).toBe(Math.round(dodged));
    expect(reds(sketch(src, 1, 2))[1]).toBe(Math.round(255 * (dodged / 255) ** 2));
  });

  it('keeps alpha', () => {
    expect(pixels(sketch(row([50, 60, 70, 33]), 1, 1))[0]![3]).toBe(33);
  });
});

describe('texture entries in the effect registry', () => {
  it('sizes neighbourhoods by the long side, so the preview matches the download', () => {
    // 2% of 100 px is a 2 px block; the same 2% of 50 px is 1 px.
    const ramp = (n: number) => rasterOf(n, 1, Array.from({ length: n }, (_, i) => [i * 2, 0, 0, 255]).flat());
    expect(reds(applyEffect('pixelate', ramp(100), 2)).slice(0, 4)).toEqual([1, 1, 5, 5]);
    expect(reds(applyEffect('pixelate', ramp(50), 2)).slice(0, 4)).toEqual([0, 2, 4, 6]);
  });

  it('runs every texture effect', () => {
    const r = flat(8, 6, [120, 80, 40, 255]);
    expect(applyEffect('emboss', r, { from: 'top-left', depth: 1, size: 0.1 }).data.length).toBe(r.data.length);
    expect(applyEffect('edges', r, { mode: 'dark-on-white', gain: 2, size: 0.1 }).data[0]).toBe(255);
    expect(applyEffect('grain', r, { strength: 10, size: 0.1 }).data.length).toBe(r.data.length);
    expect(applyEffect('halftone', r, { mode: 'mono', size: 30 }).data.length).toBe(r.data.length);
    expect(applyEffect('sketch', r, { radius: 5, depth: 1 }).data[0]).toBe(255);
  });

  it('runs any other effect by id through look, for the gallery page', () => {
    expect([...applyEffect('look', rasterOf(1, 1, [10, 20, 30, 255]), { effect: 'invert', param: 'colour' }).data]).toEqual([
      245, 235, 225, 255,
    ]);
    expect(() => applyEffect('look', rasterOf(1, 1, [0, 0, 0, 255]), { effect: 'look', param: null })).toThrow();
  });
});
