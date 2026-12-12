/**
 * Mixing colours in chosen amounts, the way a screen mixes them.
 *
 * Two spaces, both available in CSS color-mix(): sRGB averages the stored
 * channel values, which is what most tools do, and the middle of two bright
 * colours comes out dark and muddy (red and green make #808000); OKLab
 * averages perceived lightness and colour, so that middle stays bright. Neither is paint: blue and yellow
 * light make grey, not green, and the page says so.
 */
import { parseHex } from '../css/colour';
import { toHex } from './palette';
import { hexToOklab, oklabToHex } from './oklab';

export type MixSpace = 'oklab' | 'srgb';
export interface MixPart {
  hex: string;
  weight: number;
}

function live(parts: readonly MixPart[]): MixPart[] {
  const used = parts.filter((p) => p.weight > 0 && parseHex(p.hex));
  if (used.length === 0) throw new Error('Give at least one colour an amount above zero.');
  return used;
}

export function mixColors(parts: readonly MixPart[], space: MixSpace): string {
  const used = live(parts);
  const total = used.reduce((n, p) => n + p.weight, 0);
  if (space === 'srgb') {
    const sum = { r: 0, g: 0, b: 0 };
    for (const p of used) {
      const c = parseHex(p.hex)!;
      sum.r += c.r * p.weight;
      sum.g += c.g * p.weight;
      sum.b += c.b * p.weight;
    }
    return toHex({ r: Math.round(sum.r / total), g: Math.round(sum.g / total), b: Math.round(sum.b / total) });
  }
  const sum = { l: 0, a: 0, b: 0 };
  for (const p of used) {
    const c = hexToOklab(p.hex);
    sum.l += c.l * p.weight;
    sum.a += c.a * p.weight;
    sum.b += c.b * p.weight;
  }
  return oklabToHex({ l: sum.l / total, a: sum.a / total, b: sum.b / total });
}

const pct = (n: number) => `${Math.round(n * 100) / 100}%`;

/** The same mix as CSS. color-mix takes two colours, so more are nested, each pair weighted by what it carries. */
export function colorMixCss(parts: readonly MixPart[], space: MixSpace): string {
  const used = live(parts);
  if (used.length === 1) return used[0]!.hex;
  let expr = used[0]!.hex;
  let carried = used[0]!.weight;
  for (const p of used.slice(1)) {
    const total = carried + p.weight;
    expr = `color-mix(in ${space}, ${expr} ${pct((carried / total) * 100)}, ${p.hex} ${pct((p.weight / total) * 100)})`;
    carried = total;
  }
  return expr;
}
