import { describe, it, expect } from 'vitest';
import { rasterOf } from './raster';
import { autoGamma, colorize, duotone, gamma, hueShift, simulateCvd, solarize, vignette } from './effects-tone';

const px = (...rgba: number[]) => rasterOf(rgba.length / 4, 1, rgba);
const bytes = (r: { data: Uint8ClampedArray }) => [...r.data];
const greySquare = (v: number) => rasterOf(3, 3, Array.from({ length: 9 }, () => [v, v, v, 255]).flat());

describe('solarize', () => {
  it('inverts each channel above the level and leaves the rest and alpha alone', () => {
    expect(bytes(solarize(px(100, 128, 200, 77), 128))).toEqual([100, 128, 55, 77]);
  });

  it('does not change its input', () => {
    const r = px(200, 200, 200, 255);
    solarize(r, 10);
    expect(bytes(r)).toEqual([200, 200, 200, 255]);
  });
});

describe('gamma', () => {
  it('above 1 lifts the midtones, keeping black and white where they are', () => {
    expect(bytes(gamma(px(0, 64, 255, 9), 2))).toEqual([0, 128, 255, 9]);
  });

  it('below 1 deepens them', () => {
    expect(bytes(gamma(px(128, 0, 255, 255), 0.5))).toEqual([64, 0, 255, 255]);
  });

  it('auto picks the gamma that maps the mean luma to mid-grey', () => {
    const r = px(32, 32, 32, 255, 96, 96, 96, 255);
    expect(autoGamma(r)).toBeCloseTo(Math.log(64 / 255) / Math.log(0.5), 6);
    expect(bytes(gamma(r, autoGamma(r)))).toEqual([90, 90, 90, 255, 156, 156, 156, 255]);
  });

  it('auto leaves out transparent pixels and stays at 1 on pure black or white', () => {
    expect(autoGamma(px(32, 32, 32, 255, 96, 96, 96, 255, 255, 255, 255, 0))).toBeCloseTo(1.99435, 4);
    expect(autoGamma(px(0, 0, 0, 255))).toBe(1);
    expect(autoGamma(px(255, 255, 255, 255))).toBe(1);
  });

  it('auto keeps to a sane range on a nearly black image', () => {
    expect(autoGamma(px(1, 1, 1, 255))).toBe(3);
  });
});

describe('hueShift', () => {
  it('turns red to green at 120 degrees and to magenta at -60', () => {
    expect(bytes(hueShift(px(255, 0, 0, 255), 120))).toEqual([0, 255, 0, 255]);
    expect(bytes(hueShift(px(255, 0, 0, 255), -60))).toEqual([255, 0, 255, 255]);
  });

  it('keeps the lightest and darkest channel, so 180 degrees is the HSL complement', () => {
    expect(bytes(hueShift(px(200, 100, 50, 40), 180))).toEqual([50, 150, 200, 40]);
  });

  it('leaves greys alone and comes back to the start at 360', () => {
    expect(bytes(hueShift(px(90, 90, 90, 255), 77))).toEqual([90, 90, 90, 255]);
    expect(bytes(hueShift(px(200, 100, 50, 255), 360))).toEqual([200, 100, 50, 255]);
  });
});

describe('vignette', () => {
  const at = (r: { data: Uint8ClampedArray }, x: number, y: number) => r.data[(y * 3 + x) * 4]!;

  it('darkens towards the corners and leaves the centre as it was', () => {
    const out = vignette(greySquare(200), 0.5);
    expect(at(out, 1, 1)).toBe(200);
    expect(at(out, 1, 0)).toBe(191);
    expect(at(out, 0, 0)).toBe(152);
    expect(out.data[3]).toBe(255);
  });

  it('a negative amount lightens towards white instead', () => {
    const out = vignette(greySquare(200), -0.5);
    expect(at(out, 1, 1)).toBe(200);
    expect(at(out, 1, 0)).toBe(203);
    expect(at(out, 0, 0)).toBe(213);
  });

  it('measures from the image size, so a bigger copy gets the same falloff', () => {
    const flat = (w: number, h: number) => rasterOf(w, h, Array.from({ length: w * h }, () => [200, 200, 200, 255]).flat());
    const small = vignette(flat(4, 2), 0.8);
    const big = vignette(flat(12, 6), 0.8);
    // Pixel (1, 1) of the copy three times the size sits where pixel (0, 0) of the small one does.
    expect(small.data[0]).toBeLessThan(200);
    expect(big.data[(1 * 12 + 1) * 4]).toBe(small.data[0]);
  });
});

describe('duotone', () => {
  const pair = { dark: [20, 40, 60], light: [220, 200, 180] } as const;

  it('maps black to the dark colour and white to the light one', () => {
    expect(bytes(duotone(px(0, 0, 0, 255, 255, 255, 255, 128), pair))).toEqual([20, 40, 60, 255, 220, 200, 180, 128]);
  });

  it('places everything else along the gradient by its luma', () => {
    // Red has a luma of 0.2126 x 255.
    expect(bytes(duotone(px(255, 0, 0, 255), pair))).toEqual([63, 74, 86, 255]);
  });
});

describe('colorize', () => {
  it('tints a grey with the colour and keeps its luma', () => {
    expect(bytes(colorize(px(100, 100, 100, 255), { colour: [255, 0, 0], amount: 1 }))).toEqual([255, 58, 58, 255]);
  });

  it('leaves black and white as they are', () => {
    expect(bytes(colorize(px(0, 0, 0, 255, 255, 255, 255, 255), { colour: [30, 90, 200], amount: 1 }))).toEqual([
      0, 0, 0, 255, 255, 255, 255, 255,
    ]);
  });

  it('blends with the original at a lower amount', () => {
    expect(bytes(colorize(px(100, 100, 100, 255), { colour: [255, 0, 0], amount: 0.5 }))).toEqual([178, 79, 79, 255]);
  });

  it('copes with a pure black or white tint', () => {
    expect(bytes(colorize(px(100, 100, 100, 255), { colour: [0, 0, 0], amount: 1 }))).toEqual([100, 100, 100, 255]);
    expect(bytes(colorize(px(100, 100, 100, 255), { colour: [255, 255, 255], amount: 1 }))).toEqual([100, 100, 100, 255]);
  });
});

describe('simulateCvd', () => {
  it('works in linear RGB: red for a protanope comes out olive, not near black', () => {
    // In gamma-encoded values the same matrix would give 39, 29, 0.
    expect(bytes(simulateCvd(px(255, 0, 0, 255), 'protanopia'))).toEqual([109, 95, 0, 255]);
  });

  it('uses the deuteranopia and tritanopia matrices', () => {
    expect(bytes(simulateCvd(px(0, 255, 0, 255), 'deuteranopia'))).toEqual([239, 214, 58, 255]);
    expect(bytes(simulateCvd(px(0, 0, 255, 99), 'tritanopia'))).toEqual([0, 107, 150, 99]);
  });

  it('keeps greys grey and white white', () => {
    for (const kind of ['protanopia', 'deuteranopia', 'tritanopia', 'achromatopsia'] as const) {
      expect(bytes(simulateCvd(px(128, 128, 128, 255, 255, 255, 255, 255), kind))).toEqual([
        128, 128, 128, 255, 255, 255, 255, 255,
      ]);
    }
  });

  it('achromatopsia is the linear luminance, so red is mid-grey', () => {
    expect(bytes(simulateCvd(px(255, 0, 0, 255, 200, 100, 50, 255), 'achromatopsia'))).toEqual([
      127, 127, 127, 255, 128, 128, 128, 255,
    ]);
  });
});

describe('the tone effects in the registry', () => {
  it('are all runnable by id', async () => {
    const { EFFECTS } = await import('./registry');
    for (const id of ['solarize', 'gamma', 'hueShift', 'vignette', 'duotone', 'colorize', 'colorBlindness']) {
      expect(EFFECTS).toHaveProperty(id);
    }
  });

  it('works out auto gamma from the image it is given', async () => {
    const { applyEffect } = await import('./registry');
    expect(bytes(applyEffect('gamma', px(32, 32, 32, 255, 96, 96, 96, 255), 'auto'))).toEqual([90, 90, 90, 255, 156, 156, 156, 255]);
  });

  it('passes the colour-blindness type through', async () => {
    const { applyEffect } = await import('./registry');
    expect(bytes(applyEffect('colorBlindness', px(255, 0, 0, 255), 'protanopia'))).toEqual([109, 95, 0, 255]);
  });
});
