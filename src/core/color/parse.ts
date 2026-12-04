/**
 * Reading a colour a person typed, and moving it through HSL without losing
 * precision.
 *
 * Only the forms people paste from design tools and stylesheets are read here:
 * hex, rgb() and hsl(). Named colours and newer spaces such as oklch() are left
 * to the page, which can ask the browser to resolve them; a list of 148 names
 * copied by hand into this file would be one more thing to get wrong.
 */
import type { Rgb } from './palette';

export interface ParsedColor {
  rgb: Rgb;
  /** 0 to 1. */
  alpha: number;
}

const HEX = /^#?([0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/i;
const FUNC = /^(rgba?|hsla?)\(\s*(.*?)\s*\)$/i;

function channel(raw: string): number | null {
  const pct = raw.endsWith('%');
  const n = Number(pct ? raw.slice(0, -1) : raw);
  if (raw === '' || !Number.isFinite(n)) return null;
  return Math.max(0, Math.min(255, Math.round(pct ? (n / 100) * 255 : n)));
}

function alphaOf(raw: string | undefined): number | null {
  if (raw === undefined) return 1;
  const pct = raw.endsWith('%');
  const n = Number(pct ? raw.slice(0, -1) : raw);
  if (raw === '' || !Number.isFinite(n)) return null;
  return Math.max(0, Math.min(1, pct ? n / 100 : n));
}

function percent(raw: string): number | null {
  const n = Number(raw.replace(/%$/, ''));
  return raw === '' || !Number.isFinite(n) ? null : Math.max(0, Math.min(100, n));
}

function hue(raw: string): number | null {
  const m = /^(-?[\d.]+)(deg|turn|rad)?$/i.exec(raw);
  if (!m) return null;
  const n = Number(m[1]);
  if (!Number.isFinite(n)) return null;
  const unit = (m[2] ?? 'deg').toLowerCase();
  const deg = unit === 'turn' ? n * 360 : unit === 'rad' ? (n * 180) / Math.PI : n;
  return ((deg % 360) + 360) % 360;
}

/** The colour in `text`, or null when it is not a hex, rgb() or hsl() colour. */
export function parseColor(text: string): ParsedColor | null {
  const t = text.trim();
  const hex = HEX.exec(t);
  if (hex) {
    let h = hex[1]!;
    if (h.length <= 4) h = [...h].map((c) => c + c).join('');
    const n = (i: number) => parseInt(h.slice(i, i + 2), 16);
    return { rgb: { r: n(0), g: n(2), b: n(4) }, alpha: h.length === 8 ? n(6) / 255 : 1 };
  }
  const fn = FUNC.exec(t);
  if (!fn) return null;
  // Both syntaxes: "1, 2, 3, 0.5" and "1 2 3 / 0.5".
  const body = fn[2]!.replace(/\s*\/\s*/, ',').replace(/\s*,\s*/g, ',').replace(/\s+/g, ',');
  const parts = body.split(',');
  if (parts.length < 3 || parts.length > 4) return null;
  const alpha = alphaOf(parts[3]);
  if (alpha === null) return null;
  if (fn[1]!.toLowerCase().startsWith('rgb')) {
    const [r, g, b] = parts.slice(0, 3).map(channel);
    if (r == null || g == null || b == null) return null;
    return { rgb: { r, g, b }, alpha };
  }
  const h = hue(parts[0]!);
  const s = percent(parts[1]!);
  const l = percent(parts[2]!);
  if (h === null || s === null || l === null) return null;
  return { rgb: rgbFromHsl(h, s, l), alpha };
}

/** Hue in degrees, saturation and lightness in percent, unrounded. */
export function hslOf({ r, g, b }: Rgb): { h: number; s: number; l: number } {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const l = (max + min) / 2;
  const d = max - min;
  let h = 0;
  let s = 0;
  if (d !== 0) {
    s = d / (1 - Math.abs(2 * l - 1));
    if (max === rn) h = ((gn - bn) / d) % 6;
    else if (max === gn) h = (bn - rn) / d + 2;
    else h = (rn - gn) / d + 4;
    h *= 60;
    if (h < 0) h += 360;
  }
  return { h, s: s * 100, l: l * 100 };
}

/**
 * HSL to RGB, taking fractional inputs. random-color's hslToRgb takes whole
 * numbers only, which is too coarse for searching lightness in small steps.
 */
export function rgbFromHsl(h: number, s: number, l: number): Rgb {
  const sn = Math.max(0, Math.min(100, s)) / 100;
  const ln = Math.max(0, Math.min(100, l)) / 100;
  const k = (n: number) => (n + (((h % 360) + 360) % 360) / 30) % 12;
  const a = sn * Math.min(ln, 1 - ln);
  const f = (n: number) => ln - a * Math.max(-1, Math.min(k(n) - 3, 9 - k(n), 1));
  return { r: Math.round(f(0) * 255), g: Math.round(f(8) * 255), b: Math.round(f(4) * 255) };
}
