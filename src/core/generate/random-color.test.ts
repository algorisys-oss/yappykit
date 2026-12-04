import { describe, it, expect } from 'vitest';
import type { RandomBytes } from './random';
import { toHslCss } from '../color/palette';
import { hslToRgb, randomColors, type ColorStyle } from './random-color';

/** A byte source that replays a fixed list, so the draws are checkable by hand. */
const replay = (...bytes: number[]): RandomBytes => {
  let i = 0;
  return (n) => {
    const out = new Uint8Array(n);
    for (let k = 0; k < n; k++) out[k] = bytes[i++ % bytes.length]!;
    return out;
  };
};

const lightness = (css: string) => Number(/, (\d+)%\)$/.exec(css)![1]);

describe('random colours', () => {
  it('draws any colour straight from three bytes', () => {
    expect(randomColors('any', 1, replay(255, 0, 128))).toEqual([{ r: 255, g: 0, b: 128 }]);
  });

  it('keeps each style inside its lightness band', () => {
    const bands: Record<Exclude<ColorStyle, 'any'>, [number, number]> = { pastel: [78, 92], vivid: [43, 57], dark: [13, 32] };
    for (const [style, [lo, hi]] of Object.entries(bands)) {
      for (const c of randomColors(style as ColorStyle, 50)) {
        const l = lightness(toHslCss(c));
        expect(l).toBeGreaterThanOrEqual(lo);
        expect(l).toBeLessThanOrEqual(hi);
      }
    }
  });

  it('converts HSL to RGB', () => {
    expect(hslToRgb(0, 100, 50)).toEqual({ r: 255, g: 0, b: 0 });
    expect(hslToRgb(120, 100, 25)).toEqual({ r: 0, g: 128, b: 0 });
    expect(hslToRgb(0, 0, 100)).toEqual({ r: 255, g: 255, b: 255 });
  });

  it('keeps the count between 1 and 100', () => {
    expect(() => randomColors('any', 0)).toThrow('1 to 100');
  });
});
