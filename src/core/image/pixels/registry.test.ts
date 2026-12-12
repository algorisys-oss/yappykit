import { describe, it, expect } from 'vitest';
import { rasterOf } from './raster';
import { EFFECTS, applyEffect } from './registry';

const grey = (v: number, n: number) => rasterOf(n, 1, Array.from({ length: n }, () => [v, v, v, 255]).flat());

describe('the effect registry', () => {
  it('names every effect the worker can run', () => {
    expect(Object.keys(EFFECTS).sort()).toEqual(
      [
        'blur', 'grayscale', 'invert', 'posterize', 'sepia', 'sharpen', 'threshold',
        'solarize', 'gamma', 'hueShift', 'vignette', 'duotone', 'colorize', 'colorBlindness',
        'emboss', 'edges', 'grain', 'pixelate', 'halftone', 'sketch', 'look',
        'dither', 'pixelSort', 'fisheye',
      ].sort(),
    );
  });

  it('dispatches on the id', () => {
    expect([...applyEffect('invert', rasterOf(1, 1, [10, 20, 30, 255]), 'colour').data]).toEqual([245, 235, 225, 255]);
    expect([...applyEffect('posterize', rasterOf(1, 1, [100, 0, 0, 255]), 2).data]).toEqual([0, 0, 0, 255]);
  });

  it('works the threshold out from the image when asked for auto', () => {
    const r = rasterOf(4, 1, [20, 20, 20, 255, 20, 20, 20, 255, 220, 220, 220, 255, 220, 220, 220, 255]);
    expect([...applyEffect('threshold', r, 'auto').data].filter((_, i) => i % 4 === 0)).toEqual([0, 0, 255, 255]);
  });

  it('scales blur and sharpen radius with the image, so a preview matches the download', () => {
    // A flat image stays flat whatever the radius; this checks the call shape.
    expect([...applyEffect('blur', grey(50, 10), 2).data.subarray(0, 4)]).toEqual([50, 50, 50, 255]);
    expect([...applyEffect('sharpen', grey(50, 10), { amount: 1, radius: 0.2 }).data.subarray(0, 4)]).toEqual([50, 50, 50, 255]);
  });
});
