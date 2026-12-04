/**
 * WCAG 2 contrast: the ratio, what it passes, and the nearest colour that
 * would pass instead.
 *
 * The thresholds are the WCAG 2.2 ones: 4.5 and 7 for body text (1.4.3 and
 * 1.4.6), 3 and 4.5 for large text, and 3 for user interface parts and
 * graphics (1.4.11). The ratio is compared unrounded, because WCAG does not
 * round: 4.499 fails 4.5 even though it would print as 4.50.
 */
import { contrastRatio, type Rgb } from './palette';
import { hslOf, rgbFromHsl } from './parse';

export interface ContrastResult {
  ratio: number;
  normalAA: boolean;
  normalAAA: boolean;
  largeAA: boolean;
  largeAAA: boolean;
  ui: boolean;
}

export function checkContrast(fg: Rgb, bg: Rgb): ContrastResult {
  const ratio = contrastRatio(fg, bg);
  return {
    ratio,
    normalAA: ratio >= 4.5,
    normalAAA: ratio >= 7,
    largeAA: ratio >= 3,
    largeAAA: ratio >= 4.5,
    ui: ratio >= 3,
  };
}

/** Two decimals, cut rather than rounded, so a failing ratio never prints as a passing one. */
export function formatRatio(ratio: number): string {
  return (Math.floor(ratio * 100 + 1e-9) / 100).toFixed(2);
}

/** What a colour with this alpha looks like over `behind`. */
export function flatten(rgb: Rgb, alpha: number, behind: Rgb): Rgb {
  const mix = (a: number, b: number) => Math.round(a * alpha + b * (1 - alpha));
  return { r: mix(rgb.r, behind.r), g: mix(rgb.g, behind.g), b: mix(rgb.b, behind.b) };
}

/**
 * The colour nearest `color` that reaches `target` against `against`, or null
 * when none can.
 *
 * "Nearest" means the smallest change of HSL lightness with hue and saturation
 * held, so a brand blue stays a blue. With those two fixed, every RGB channel
 * rises with lightness, so contrast moves one way along each direction and the
 * first pass found walking out from the start is the closest one.
 */
export function nearestPassing(color: Rgb, against: Rgb, target: number): Rgb | null {
  if (contrastRatio(color, against) >= target) return color;
  const { h, s, l } = hslOf(color);
  const STEP = 0.1;
  let best: { rgb: Rgb; d: number } | null = null;
  for (const dir of [-1, 1]) {
    for (let k = 1; ; k++) {
      const next = l + dir * k * STEP;
      if (next < -STEP / 2 || next > 100 + STEP / 2) break;
      const rgb = rgbFromHsl(h, s, Math.max(0, Math.min(100, next)));
      if (contrastRatio(rgb, against) >= target) {
        if (!best || k * STEP < best.d) best = { rgb, d: k * STEP };
        break;
      }
    }
  }
  return best?.rgb ?? null;
}
