import { describe, expect, it } from 'vitest';
import { hexToOklch, oklchToHex, inGamut, hexToOklab, oklabToHex } from './oklab';

describe('OKLab and OKLCH', () => {
  it('matches published values for white, black and pure red', () => {
    expect(hexToOklch('#ffffff').l).toBeCloseTo(1, 3);
    expect(hexToOklch('#000000').l).toBeCloseTo(0, 3);
    const red = hexToOklch('#ff0000');
    expect(red.l).toBeCloseTo(0.628, 3);
    expect(red.c).toBeCloseTo(0.2577, 3);
    expect(red.h).toBeCloseTo(29.23, 1);
  });

  it('round-trips sRGB colours exactly', () => {
    for (const hex of ['#3b82f6', '#10b981', '#f59e0b', '#7c3aed', '#123456', '#808080']) {
      expect(oklchToHex(hexToOklch(hex))).toBe(hex);
      expect(oklabToHex(hexToOklab(hex))).toBe(hex);
    }
  });

  it('knows when a colour is outside sRGB', () => {
    expect(inGamut({ l: 0.6, c: 0.1, h: 250 })).toBe(true);
    expect(inGamut({ l: 0.95, c: 0.3, h: 140 })).toBe(false);
  });

  it('brings an out-of-gamut colour back by lowering chroma, keeping lightness and hue', () => {
    const hex = oklchToHex({ l: 0.95, c: 0.3, h: 140 });
    const back = hexToOklch(hex);
    expect(back.l).toBeCloseTo(0.95, 1);
    expect(back.c).toBeLessThan(0.3);
  });
});
