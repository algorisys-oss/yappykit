/**
 * OKLab and OKLCH, Björn Ottosson's perceptual colour spaces (the same ones
 * CSS oklab() and oklch() use). Equal steps in OKLCH lightness look like
 * equal steps to the eye, which plain sRGB and HSL lightness do not, so the
 * colour scale and the "perceptual" mixer work here.
 */
import { parseHex } from '../css/colour';
import { toHex } from './palette';

export interface Oklab {
  l: number;
  a: number;
  b: number;
}
export interface Oklch {
  l: number;
  c: number;
  /** Degrees, 0 to 360. Meaningless when c is 0. */
  h: number;
}

const toLinear = (v: number) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
const toGamma = (v: number) => (v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055);

function linearToOklab(r: number, g: number, b: number): Oklab {
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return {
    l: 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    a: 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    b: 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  };
}

function oklabToLinear({ l: L, a, b }: Oklab): [number, number, number] {
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ];
}

export function hexToOklab(hex: string): Oklab {
  const rgb = parseHex(hex);
  if (!rgb) throw new Error(`Not a colour: ${hex}`);
  return linearToOklab(toLinear(rgb.r / 255), toLinear(rgb.g / 255), toLinear(rgb.b / 255));
}

export function hexToOklch(hex: string): Oklch {
  const { l, a, b } = hexToOklab(hex);
  const c = Math.hypot(a, b);
  const h = c < 1e-4 ? 0 : ((Math.atan2(b, a) * 180) / Math.PI + 360) % 360;
  return { l, c, h };
}

const lchToLab = ({ l, c, h }: Oklch): Oklab => ({ l, a: c * Math.cos((h * Math.PI) / 180), b: c * Math.sin((h * Math.PI) / 180) });

const EPS = 1e-4;
const fits = (rgb: [number, number, number]) => rgb.every((v) => v >= -EPS && v <= 1 + EPS);

export function inGamut(c: Oklch): boolean {
  return fits(oklabToLinear(lchToLab(c)));
}

function linearToHex(rgb: [number, number, number]): string {
  const [r, g, b] = rgb.map((v) => Math.round(Math.min(1, Math.max(0, toGamma(Math.min(1, Math.max(0, v))))) * 255));
  return toHex({ r: r!, g: g!, b: b! });
}

/** Out-of-gamut values are clipped per channel; for OKLCH use oklchToHex, which keeps the hue. */
export function oklabToHex(lab: Oklab): string {
  return linearToHex(oklabToLinear(lab));
}

/** The colour in sRGB. When it does not fit, chroma is lowered until it does, so lightness and hue stay put. */
export function oklchToHex(c: Oklch): string {
  const l = Math.min(1, Math.max(0, c.l));
  if (inGamut({ ...c, l })) return oklabToHex(lchToLab({ ...c, l }));
  let lo = 0;
  let hi = c.c;
  for (let i = 0; i < 24; i++) {
    const mid = (lo + hi) / 2;
    if (inGamut({ l, c: mid, h: c.h })) lo = mid;
    else hi = mid;
  }
  return oklabToHex(lchToLab({ l, c: lo, h: c.h }));
}
