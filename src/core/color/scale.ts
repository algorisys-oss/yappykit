/**
 * A design-system colour scale from one colour: eleven steps, 50 to 950, the
 * way Tailwind and most design systems name them.
 *
 * Steps are placed at fixed OKLCH lightness values, so the scale looks evenly
 * spaced to the eye, and the hue is held. Chroma is shaped along the scale
 * (low at the pale and dark ends, full in the middle), and anything sRGB
 * cannot show has its chroma lowered rather than its hue shifted. The colour
 * you started from goes in unchanged, at the step nearest its lightness.
 */
import { parseHex } from '../css/colour';
import { contrastRatio, WHITE, BLACK } from './palette';
import { variableName } from './harmony';
import { hexToOklch, oklchToHex } from './oklab';

export const SCALE_STEPS = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950] as const;

/** OKLCH lightness per step, close to Tailwind's own palette. */
const LIGHTNESS = [0.97, 0.932, 0.882, 0.809, 0.707, 0.623, 0.546, 0.488, 0.424, 0.379, 0.282];
/** Chroma relative to the colour's own, per step. */
const CHROMA = [0.07, 0.15, 0.29, 0.53, 0.85, 1, 1.05, 1, 0.85, 0.68, 0.45];

export interface ScaleStep {
  step: (typeof SCALE_STEPS)[number];
  hex: string;
  isBase: boolean;
  onWhite: number;
  onBlack: number;
  /** The text colour with the higher contrast on this swatch. */
  text: 'black' | 'white';
}

function describe(step: ScaleStep['step'], hex: string, isBase: boolean): ScaleStep {
  const rgb = parseHex(hex)!;
  const onWhite = contrastRatio(rgb, WHITE);
  const onBlack = contrastRatio(rgb, BLACK);
  return { step, hex, isBase, onWhite, onBlack, text: onBlack >= onWhite ? 'black' : 'white' };
}

export function colorScale(baseHex: string): ScaleStep[] {
  const base = hexToOklch(baseHex);
  let nearest = 0;
  for (let i = 1; i < LIGHTNESS.length; i++) if (Math.abs(LIGHTNESS[i]! - base.l) < Math.abs(LIGHTNESS[nearest]! - base.l)) nearest = i;
  // The base chroma is what the colour has at its own step; the curve is scaled from there.
  const peak = base.c / CHROMA[nearest]!;
  return SCALE_STEPS.map((step, i) =>
    i === nearest ? describe(step, baseHex.toLowerCase(), true) : describe(step, oklchToHex({ l: LIGHTNESS[i]!, c: peak * CHROMA[i]!, h: base.h }), false),
  );
}

/** Tones: the colour moved toward a grey of the same lightness. */
export function tones(baseHex: string): { pct: number; hex: string }[] {
  const base = hexToOklch(baseHex);
  return [20, 40, 60, 80].map((pct) => ({ pct, hex: oklchToHex({ ...base, c: base.c * (1 - pct / 100) }) }));
}

export function scaleCss(scale: readonly ScaleStep[], name: string): string {
  const n = variableName(name);
  return `:root {\n${scale.map((s) => `  --${n}-${s.step}: ${s.hex};`).join('\n')}\n}`;
}

export function scaleTailwind(scale: readonly ScaleStep[], name: string): string {
  const n = variableName(name);
  const key = /^[a-z_$][a-z0-9_$]*$/.test(n) ? n : `'${n}'`;
  return `${key}: {\n${scale.map((s) => `  ${s.step}: '${s.hex}',`).join('\n')}\n},`;
}

export function scaleJson(scale: readonly ScaleStep[], name: string): string {
  return JSON.stringify({ [variableName(name)]: Object.fromEntries(scale.map((s) => [String(s.step), s.hex])) }, null, 2);
}
