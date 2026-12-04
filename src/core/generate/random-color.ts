/**
 * Random colours, either anything at all or within a family (pastel, vivid,
 * dark), drawn from random.ts's crypto source.
 *
 * "Any" is three random bytes, so every one of the 16.7 million sRGB colours is
 * equally likely; most of those are muddy mid-tones, which is why the families
 * exist. A family fixes ranges for saturation and lightness in HSL and draws
 * the hue freely.
 */
import { cryptoBytes, randomBelow, type RandomBytes } from './random';
import type { Rgb } from '../color/palette';

export type ColorStyle = 'any' | 'pastel' | 'vivid' | 'dark';

/** [lowest, highest] saturation and lightness, in percent. */
const FAMILIES: Record<Exclude<ColorStyle, 'any'>, { s: [number, number]; l: [number, number] }> = {
  pastel: { s: [50, 80], l: [80, 90] },
  vivid: { s: [80, 100], l: [45, 55] },
  dark: { s: [30, 70], l: [15, 30] },
};

export const MAX_COLORS = 100;

export function hslToRgb(h: number, s: number, l: number): Rgb {
  const sn = s / 100;
  const ln = l / 100;
  const k = (n: number) => (n + h / 30) % 12;
  const a = sn * Math.min(ln, 1 - ln);
  const f = (n: number) => ln - a * Math.max(-1, Math.min(k(n) - 3, 9 - k(n), 1));
  return { r: Math.round(f(0) * 255), g: Math.round(f(8) * 255), b: Math.round(f(4) * 255) };
}

const between = ([lo, hi]: [number, number], bytes: RandomBytes) => lo + randomBelow(hi - lo + 1, bytes);

export function randomColors(style: ColorStyle, count: number, bytes: RandomBytes = cryptoBytes): Rgb[] {
  if (!Number.isInteger(count) || count < 1 || count > MAX_COLORS) throw new Error(`Ask for from 1 to ${MAX_COLORS} colours.`);
  return Array.from({ length: count }, () => {
    if (style === 'any') {
      const [r, g, b] = bytes(3);
      return { r: r!, g: g!, b: b! };
    }
    const fam = FAMILIES[style];
    return hslToRgb(randomBelow(360, bytes), between(fam.s, bytes), between(fam.l, bytes));
  });
}
