import { describe, expect, it } from 'vitest';
import { hslOf, parseColor, rgbFromHsl } from './parse';

describe('parseColor', () => {
  it('reads hex in its four lengths, with or without the hash', () => {
    expect(parseColor('#1b1f3b')).toEqual({ rgb: { r: 27, g: 31, b: 59 }, alpha: 1 });
    expect(parseColor('1B1F3B')).toEqual({ rgb: { r: 27, g: 31, b: 59 }, alpha: 1 });
    expect(parseColor('#fff')).toEqual({ rgb: { r: 255, g: 255, b: 255 }, alpha: 1 });
    expect(parseColor('#0008')!.alpha).toBeCloseTo(0x88 / 255);
    expect(parseColor('#00000080')!.alpha).toBeCloseTo(128 / 255);
  });

  it('reads rgb() and rgba() in comma and space syntax', () => {
    expect(parseColor('rgb(255, 0, 128)')).toEqual({ rgb: { r: 255, g: 0, b: 128 }, alpha: 1 });
    expect(parseColor('rgba(10,20,30,0.5)')).toEqual({ rgb: { r: 10, g: 20, b: 30 }, alpha: 0.5 });
    expect(parseColor('rgb(10 20 30 / 50%)')).toEqual({ rgb: { r: 10, g: 20, b: 30 }, alpha: 0.5 });
    expect(parseColor('rgb(100%, 0%, 50%)')).toEqual({ rgb: { r: 255, g: 0, b: 128 }, alpha: 1 });
  });

  it('reads hsl() and hsla()', () => {
    expect(parseColor('hsl(0, 100%, 50%)')).toEqual({ rgb: { r: 255, g: 0, b: 0 }, alpha: 1 });
    expect(parseColor('hsl(120deg 100% 25% / 0.25)')).toEqual({ rgb: { r: 0, g: 128, b: 0 }, alpha: 0.25 });
  });

  it('refuses what it cannot read rather than guessing', () => {
    expect(parseColor('')).toBeNull();
    expect(parseColor('#12345')).toBeNull();
    expect(parseColor('rgb(1, 2)')).toBeNull();
    expect(parseColor('banana')).toBeNull();
  });
});

describe('hsl round trip', () => {
  it('gives hue, saturation and lightness as numbers', () => {
    const h = hslOf({ r: 59, g: 130, b: 246 });
    expect(Math.round(h.h)).toBe(217);
    expect(Math.round(h.s)).toBe(91);
    expect(Math.round(h.l)).toBe(60);
  });

  it('turns back into the same colour', () => {
    const c = { r: 59, g: 130, b: 246 };
    const { h, s, l } = hslOf(c);
    expect(rgbFromHsl(h, s, l)).toEqual(c);
  });

  it('keeps fractional lightness, so small steps are not lost to rounding', () => {
    expect(rgbFromHsl(0, 0, 50.2)).toEqual({ r: 128, g: 128, b: 128 });
    expect(rgbFromHsl(0, 0, 49.9)).toEqual({ r: 127, g: 127, b: 127 });
  });
});
