/**
 * The colour arithmetic the CSS generators share: a picked hex written at an
 * opacity, a shade of it, and the WCAG contrast of text or an edge against
 * what is really behind it.
 *
 * Only hex is read. The colour fields accept any CSS colour, and a named or
 * oklch colour still reaches the CSS as typed; it just cannot be measured,
 * which is why the contrast functions return null rather than a guess.
 */
import { contrastRatio, toHex, type Rgb } from '../color/palette';

export function parseHex(s: string): Rgb | null {
  const m = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(s.trim());
  if (!m) return null;
  const hex = m[1]!.length === 3 ? [...m[1]!].map((c) => c + c).join('') : m[1]!;
  const n = parseInt(hex, 16);
  return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
}

const round2 = (n: number) => Math.round(n * 100) / 100;

/** A colour at an opacity from 0 to 1, as rgba() when it is a hex. */
export function rgba(color: string, alpha: number): string {
  const a = Math.max(0, Math.min(1, alpha));
  if (a === 1) return color;
  const rgb = parseHex(color);
  if (!rgb) return `color-mix(in srgb, ${color} ${round2(a * 100)}%, transparent)`;
  return `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${round2(a)})`;
}

/** b laid over a at opacity t. */
export function mix(a: Rgb, b: Rgb, t: number): Rgb {
  return { r: a.r + (b.r - a.r) * t, g: a.g + (b.g - a.g) * t, b: a.b + (b.b - a.b) * t };
}

/** Towards white for a positive amount, towards black for a negative one; -1 to 1. */
export function shade(color: string, amount: number): string {
  const rgb = parseHex(color);
  if (!rgb) return color;
  const t = Math.max(-1, Math.min(1, amount));
  return toHex(t >= 0 ? mix(rgb, { r: 255, g: 255, b: 255 }, t) : mix(rgb, { r: 0, g: 0, b: 0 }, -t));
}

/** A see-through colour and what it sits on. */
export interface Layered {
  color: string;
  alpha: number;
  over: string;
}

function resolve(c: string | Layered): Rgb | null {
  if (typeof c === 'string') return parseHex(c);
  const top = parseHex(c.color);
  const under = parseHex(c.over);
  return top && under ? mix(under, top, Math.max(0, Math.min(1, c.alpha))) : null;
}

/** WCAG contrast between two colours, either of which may be see-through. Null when one is not hex. */
export function contrastOf(a: string | Layered, b: string | Layered): number | null {
  const x = resolve(a);
  const y = resolve(b);
  return x && y ? contrastRatio(x, y) : null;
}

/** Rounded down, because WCAG gives no credit for rounding 4.499 up to a pass. */
export function formatRatio(ratio: number): string {
  return `${Math.floor(ratio * 100) / 100}:1`;
}

/** The WCAG 2 level body text reaches at this contrast. */
export function wcagVerdict(ratio: number): 'AAA' | 'AA' | 'AA large text only' | 'Fails' {
  if (ratio >= 7) return 'AAA';
  if (ratio >= 4.5) return 'AA';
  if (ratio >= 3) return 'AA large text only';
  return 'Fails';
}
