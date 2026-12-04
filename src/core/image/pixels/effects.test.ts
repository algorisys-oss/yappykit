import { describe, it, expect } from 'vitest';
import { rasterOf, type Raster } from './raster';
import {
  LUMA_709,
  luma,
  grayscale,
  sepia,
  invert,
  gaussianKernel,
  boxSizesForGauss,
  boxPass,
  blur,
  sharpen,
  posterize,
  threshold,
  otsuLevel,
} from './effects';

/** One row of pixels, each [r, g, b, a]. */
const row = (...px: number[][]): Raster => rasterOf(px.length, 1, px.flat());
const pixels = (r: Raster) => {
  const out: number[][] = [];
  for (let i = 0; i < r.data.length; i += 4) out.push([...r.data.subarray(i, i + 4)]);
  return out;
};
const reds = (r: Raster) => pixels(r).map((p) => p[0]!);

describe('grayscale', () => {
  it('uses the Rec. 709 luma weights', () => {
    expect(LUMA_709).toEqual([0.2126, 0.7152, 0.0722]);
    // 255 x 0.2126 = 54.2, 255 x 0.7152 = 182.4, 255 x 0.0722 = 18.4
    expect(pixels(grayscale(row([255, 0, 0, 255], [0, 255, 0, 255], [0, 0, 255, 255]), 1))).toEqual([
      [54, 54, 54, 255],
      [182, 182, 182, 255],
      [18, 18, 18, 255],
    ]);
  });

  it('moves part of the way at a lower amount', () => {
    // red channel: 255 + 0.5 x (54.2 - 255) = 154.6; green: 0 + 0.5 x 54.2 = 27.1
    expect(pixels(grayscale(row([255, 0, 0, 255]), 0.5))).toEqual([[155, 27, 27, 255]]);
  });

  it('keeps alpha and leaves the input untouched', () => {
    const src = row([255, 0, 0, 40]);
    expect(pixels(grayscale(src, 1))).toEqual([[54, 54, 54, 40]]);
    expect(pixels(src)).toEqual([[255, 0, 0, 40]]);
  });

  it('gives grey back unchanged', () => {
    expect(luma(77, 77, 77)).toBeCloseTo(77, 10);
  });
});

describe('sepia', () => {
  it('applies the standard sepia matrix at full strength', () => {
    // R = .393r+.769g+.189b, G = .349r+.686g+.168b, B = .272r+.534g+.131b
    // at 100: 135.1, 120.3, 93.7; white clips R and G and lands B on 238.9
    expect(pixels(sepia(row([100, 100, 100, 255], [255, 255, 255, 7]), 1))).toEqual([
      [135, 120, 94, 255],
      [255, 255, 239, 7],
    ]);
  });

  it('blends the matrix with the identity at a lower amount, as CSS sepia() does', () => {
    // half way from 100 to 135.1 is 117.55
    expect(pixels(sepia(row([100, 100, 100, 255]), 0.5))).toEqual([[118, 110, 97, 255]]);
  });

  it('changes nothing at zero', () => {
    expect(pixels(sepia(row([12, 200, 99, 255]), 0))).toEqual([[12, 200, 99, 255]]);
  });
});

describe('invert', () => {
  it('turns each channel v into 255 - v and keeps alpha', () => {
    expect(pixels(invert(row([10, 0, 255, 128]), 'colour'))).toEqual([[245, 255, 0, 128]]);
  });

  it('inverts the grey version in mono mode', () => {
    // luma of red is 54, so its negative is 201
    expect(pixels(invert(row([255, 0, 0, 255]), 'mono'))).toEqual([[201, 201, 201, 255]]);
  });
});

describe('gaussianKernel', () => {
  it('reaches three sigma each side and sums to one', () => {
    const k = gaussianKernel(1);
    expect(k.length).toBe(7);
    expect(k.reduce((a, b) => a + b, 0)).toBeCloseTo(1, 6);
    expect(k[3]).toBeCloseTo(0.39905, 4);
    expect(k[2]).toBeCloseTo(0.24203, 4);
    expect(k[0]).toBe(k[6]);
  });
});

describe('boxSizesForGauss', () => {
  // Three box passes whose combined variance matches the Gaussian's.
  it('picks odd widths that add up to the requested sigma', () => {
    expect(boxSizesForGauss(5)).toEqual([9, 9, 11]);
    expect(boxSizesForGauss(4)).toEqual([7, 7, 9]);
  });
});

describe('boxPass', () => {
  it('averages each sample with its neighbours, repeating the edge', () => {
    const src = Float32Array.from([0, 0, 0, 9, 0, 0, 0]);
    const dst = new Float32Array(7);
    boxPass(src, dst, 7, 1, 1, true);
    expect([...dst]).toEqual([0, 0, 3, 3, 3, 0, 0]);
    boxPass(Float32Array.from([9, 0, 0]), dst, 3, 1, 1, true);
    expect([...dst.subarray(0, 3)]).toEqual([6, 3, 0]);
  });

  it('runs down columns when not horizontal', () => {
    const dst = new Float32Array(3);
    boxPass(Float32Array.from([0, 9, 0]), dst, 1, 3, 1, false);
    expect([...dst]).toEqual([3, 3, 3]);
  });
});

describe('blur', () => {
  it('spreads a single bright pixel by the Gaussian weights', () => {
    const src = row(...[0, 0, 0, 255, 0, 0, 0].map((v) => [v, v, v, 255]));
    // 255 x [0.0044, 0.0540, 0.2420, 0.3991, ...]
    expect(reds(blur(src, 1))).toEqual([1, 14, 62, 102, 62, 14, 1]);
  });

  it('leaves a flat colour flat on the fast path for a wide blur', () => {
    const flat = rasterOf(30, 20, Array.from({ length: 600 }, () => [40, 80, 120, 200]).flat());
    const out = blur(flat, 6);
    expect(new Set(pixels(out).map((p) => p.join()))).toEqual(new Set(['40,80,120,200']));
  });

  it('keeps a wide blur symmetric and roughly preserves brightness', () => {
    const px = Array.from({ length: 41 }, (_, i) => (i === 20 ? [255, 0, 0, 255] : [0, 0, 0, 255]));
    const out = reds(blur(row(...px), 5));
    expect(out).toEqual([...out].reverse());
    expect(out[20]).toBeGreaterThan(out[15]!);
    expect(Math.abs(out.reduce((a: number, b: number) => a + b, 0) - 255)).toBeLessThan(12);
  });

  it('does not let a transparent pixel darken its opaque neighbour', () => {
    expect(pixels(blur(row([200, 0, 0, 255], [0, 0, 0, 0]), 1))[0]).toEqual([200, 0, 0, 255]);
  });

  it('returns a copy for a sigma too small to matter', () => {
    const src = row([1, 2, 3, 4]);
    const out = blur(src, 0);
    expect(pixels(out)).toEqual([[1, 2, 3, 4]]);
    expect(out.data).not.toBe(src.data);
  });
});

describe('sharpen', () => {
  it('is an unsharp mask: v + amount x (v - blurred v)', () => {
    const src = row(...[100, 100, 100, 100, 200, 200, 200, 200].map((v) => [v, v, v, 255]));
    // At the step, blurred is 130.0 and 170.0, so the edge pixels move to 70 and 230.
    expect(reds(sharpen(src, 1, 1))).toEqual([100, 100, 94, 70, 230, 206, 200, 200]);
  });

  it('leaves flat areas alone and keeps alpha', () => {
    expect(pixels(sharpen(row([90, 90, 90, 33], [90, 90, 90, 33]), 2, 1))).toEqual([
      [90, 90, 90, 33],
      [90, 90, 90, 33],
    ]);
  });
});

describe('posterize', () => {
  it('snaps each channel to the nearest of N evenly spaced levels', () => {
    // 4 levels are 0, 85, 170, 255
    expect(pixels(posterize(row([42, 43, 100, 9], [200, 255, 0, 255]), 4))).toEqual([
      [0, 85, 85, 9],
      [170, 255, 0, 255],
    ]);
  });

  it('splits at the middle with two levels', () => {
    expect(reds(posterize(row([127, 0, 0, 255], [128, 0, 0, 255]), 2))).toEqual([0, 255]);
  });
});

describe('threshold', () => {
  it('makes a pixel white when its luma reaches the level, black below it', () => {
    const out = threshold(row([127, 127, 127, 255], [128, 128, 128, 90], [255, 0, 0, 255]), 128);
    expect(pixels(out)).toEqual([
      [0, 0, 0, 255],
      [255, 255, 255, 90],
      [0, 0, 0, 255],
    ]);
  });
});

describe('otsuLevel', () => {
  it('finds the level that splits two clusters of grey', () => {
    const src = row([20, 20, 20, 255], [20, 20, 20, 255], [220, 220, 220, 255], [220, 220, 220, 255]);
    expect(otsuLevel(src)).toBe(21);
    expect(reds(threshold(src, otsuLevel(src)))).toEqual([0, 0, 255, 255]);
  });

  it('puts a darker cluster of ink under the level and the paper over it', () => {
    const ink = Array.from({ length: 10 }, () => [60, 60, 60, 255]);
    const paper = Array.from({ length: 30 }, () => [235, 235, 235, 255]);
    const level = otsuLevel(row(...ink, ...paper));
    expect(level).toBeGreaterThan(60);
    expect(level).toBeLessThanOrEqual(235);
  });

  it('ignores fully transparent pixels', () => {
    const src = row([20, 20, 20, 255], [220, 220, 220, 255], [255, 255, 255, 0], [255, 255, 255, 0]);
    expect(otsuLevel(src)).toBe(21);
  });
});
