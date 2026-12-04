/**
 * A palette grown from one colour: tints and shades for depth, and the classic
 * colour-wheel harmonies for accents.
 *
 * Tints and shades are mixes with white and black in sRGB, the same sum as
 * Sass's mix() and CSS color-mix(in srgb, ...), so the numbers here can be
 * reproduced in a stylesheet. Harmonies turn the HSL hue and keep saturation
 * and lightness, which is what "complementary" and "triadic" mean on the wheel
 * designers learn; they are not perceptually even, and the copy says so.
 */
import { toHex, type Rgb } from './palette';
import { hslOf, rgbFromHsl } from './parse';

const WHITE: Rgb = { r: 255, g: 255, b: 255 };
const BLACK: Rgb = { r: 0, g: 0, b: 0 };

/** `a` moved toward `b` by `t` (0 keeps a, 1 gives b). */
export function mix(a: Rgb, b: Rgb, t: number): Rgb {
  const m = (x: number, y: number) => Math.round(x + (y - x) * t);
  return { r: m(a.r, b.r), g: m(a.g, b.g), b: m(a.b, b.b) };
}

export function rotateHue(rgb: Rgb, degrees: number): Rgb {
  const { h, s, l } = hslOf(rgb);
  if (s === 0) return rgb;
  return rgbFromHsl(h + degrees, s, l);
}

export interface Step {
  /** How much white or black is mixed in, in percent. */
  pct: number;
  rgb: Rgb;
}

export interface Palette {
  base: Rgb;
  tints: Step[];
  shades: Step[];
  complementary: Rgb;
  analogous: [Rgb, Rgb];
  triadic: [Rgb, Rgb];
}

const STEPS = [20, 40, 60, 80];

export function buildPalette(base: Rgb): Palette {
  return {
    base,
    tints: STEPS.map((pct) => ({ pct, rgb: mix(base, WHITE, pct / 100) })),
    shades: STEPS.map((pct) => ({ pct, rgb: mix(base, BLACK, pct / 100) })),
    complementary: rotateHue(base, 180),
    analogous: [rotateHue(base, -30), rotateHue(base, 30)],
    triadic: [rotateHue(base, 120), rotateHue(base, 240)],
  };
}

/** A typed name as a custom-property name: lower case, hyphens, never empty. */
export function variableName(raw: string): string {
  const slug = raw
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return slug || 'color';
}

/** The whole palette as one :root block of custom properties. */
export function cssVariables(p: Palette, name: string): string {
  const n = variableName(name);
  const lines: [string, Rgb][] = [
    [n, p.base],
    ...p.tints.map((t): [string, Rgb] => [`${n}-tint-${t.pct}`, t.rgb]),
    ...p.shades.map((t): [string, Rgb] => [`${n}-shade-${t.pct}`, t.rgb]),
    [`${n}-complement`, p.complementary],
    [`${n}-analogous-1`, p.analogous[0]],
    [`${n}-analogous-2`, p.analogous[1]],
    [`${n}-triadic-1`, p.triadic[0]],
    [`${n}-triadic-2`, p.triadic[1]],
  ];
  return `:root {\n${lines.map(([k, v]) => `  --${k}: ${toHex(v)};`).join('\n')}\n}`;
}
