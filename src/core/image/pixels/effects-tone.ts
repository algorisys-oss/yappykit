/**
 * Tone and colour effects: solarize, gamma, hue shift, vignette, duotone,
 * colorize and the colour-blindness simulation. Same contract as ./effects:
 * pure, the input is never changed, and alpha is carried through untouched.
 *
 * All but the colour-blindness simulation work on the stored (gamma-encoded)
 * values, as editors and CSS filters do. That simulation models what the cone
 * cells receive, which is light, so it decodes to linear RGB first.
 */
import { blankLike, type Raster } from './raster';
import { luma } from './effects';

export type Rgb = readonly [number, number, number] | readonly number[];

/** Applies `fn` to each pixel's RGB (x, y given for effects that depend on position); alpha is copied across. */
function mapRgb(src: Raster, fn: (r: number, g: number, b: number, out: Float64Array, x: number, y: number) => void): Raster {
  const out = blankLike(src);
  const s = src.data;
  const d = out.data;
  const px = new Float64Array(3);
  for (let i = 0, p = 0; i < s.length; i += 4, p++) {
    fn(s[i]!, s[i + 1]!, s[i + 2]!, px, p % src.width, Math.floor(p / src.width));
    d[i] = Math.round(px[0]!);
    d[i + 1] = Math.round(px[1]!);
    d[i + 2] = Math.round(px[2]!);
    d[i + 3] = s[i + 3]!;
  }
  return out;
}

/** One 256-entry table applied to every channel, for effects that treat each value on its own. */
function mapChannels(src: Raster, table: Uint8ClampedArray): Raster {
  return mapRgb(src, (r, g, b, out) => {
    out[0] = table[r]!;
    out[1] = table[g]!;
    out[2] = table[b]!;
  });
}

/**
 * The Sabattier look: every channel value above `level` is turned upside
 * down (v becomes 255 - v), the rest stay. Highlights fold back into darks
 * and edges between them pick up a bright outline.
 */
export function solarize(src: Raster, level: number): Raster {
  const table = new Uint8ClampedArray(256);
  for (let v = 0; v < 256; v++) table[v] = v > level ? 255 - v : v;
  return mapChannels(src, table);
}

/**
 * out = 255 x (v / 255)^(1 / g). Black (0) and white (255) are fixed points,
 * so nothing clips: g above 1 lifts the values in between, g below 1 pulls
 * them down, and the strongest change is in the middle and the shadows.
 */
export function gamma(src: Raster, g: number): Raster {
  const table = new Uint8ClampedArray(256);
  for (let v = 0; v < 256; v++) table[v] = Math.round(255 * (v / 255) ** (1 / g));
  return mapChannels(src, table);
}

/** Past these the picture is mostly flat black or flat white, so auto stops there. */
const AUTO_GAMMA_MIN = 1 / 3;
const AUTO_GAMMA_MAX = 3;

/**
 * The gamma that would carry the mean luma exactly to mid-grey:
 * (mean)^(1/g) = 0.5, so g = ln(mean) / ln(0.5). The mean of the result lands
 * near mid-grey rather than on it, because the curve bends. Transparent
 * pixels are not part of the picture and are left out.
 */
export function autoGamma(src: Raster): number {
  const s = src.data;
  let sum = 0;
  let count = 0;
  for (let i = 0; i < s.length; i += 4) {
    if (s[i + 3] === 0) continue;
    sum += luma(s[i]!, s[i + 1]!, s[i + 2]!);
    count++;
  }
  const mean = count ? sum / count / 255 : 0.5;
  // All black or all white has no midtones to move. The luma weights sum to
  // 1 only up to float error, so "white" is anything within half a level.
  if (mean * 255 < 0.5 || mean * 255 > 254.5) return 1;
  return Math.min(AUTO_GAMMA_MAX, Math.max(AUTO_GAMMA_MIN, Math.log(mean) / Math.log(0.5)));
}

/**
 * Rotates each pixel's hue in HSL, not with the CSS hue-rotate() matrix. HSL
 * keeps saturation and lightness, which means the largest and smallest
 * channel keep their values and only the order changes: red at 180 degrees
 * is cyan (0, 255, 255). The matrix keeps luma instead, so the same red comes
 * out a dull dark teal, and saturated colours clip.
 */
export function hueShift(src: Raster, degrees: number): Raster {
  const turn = (((degrees % 360) + 360) % 360) / 60;
  return mapRgb(src, (r, g, b, out) => {
    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    const c = max - min;
    if (c === 0) {
      out[0] = r;
      out[1] = g;
      out[2] = b;
      return;
    }
    // Hue in sixths of a turn, 0 to 6.
    let h = max === r ? (g - b) / c : max === g ? (b - r) / c + 2 : (r - g) / c + 4;
    h = (((h + turn) % 6) + 6) % 6;
    const x = c * (1 - Math.abs((h % 2) - 1));
    const sector = Math.floor(h);
    const [rr, gg, bb] =
      sector === 0 ? [c, x, 0] : sector === 1 ? [x, c, 0] : sector === 2 ? [0, c, x] : sector === 3 ? [0, x, c] : sector === 4 ? [x, 0, c] : [c, 0, x];
    out[0] = rr + min;
    out[1] = gg + min;
    out[2] = bb + min;
  });
}

/** Distance from the centre (0) to a corner (1) where the vignette starts to show. */
const VIGNETTE_INNER = 0.35;

/**
 * Darkens (amount above 0) or lightens towards white (below 0) with a smooth
 * falloff. Distance is measured in halves of the width and height, so the
 * shape is an oval that fits the frame and is the same on the small preview
 * and the full-size download. Full strength is reached only at the corners.
 */
export function vignette(src: Raster, amount: number): Raster {
  const hw = src.width / 2;
  const hh = src.height / 2;
  return mapRgb(src, (r, g, b, out, x, y) => {
    const nx = (x + 0.5 - hw) / hw;
    const ny = (y + 0.5 - hh) / hh;
    const d = Math.sqrt(nx * nx + ny * ny) / Math.SQRT2;
    const t = Math.min(1, Math.max(0, (d - VIGNETTE_INNER) / (1 - VIGNETTE_INNER)));
    const f = t * t * (3 - 2 * t) * Math.abs(amount);
    const rgb = [r, g, b];
    for (let c = 0; c < 3; c++) out[c] = amount >= 0 ? rgb[c]! * (1 - f) : rgb[c]! + (255 - rgb[c]!) * f;
  });
}

/** Each pixel's luma picks a point on a straight gradient from `dark` (black) to `light` (white). */
export function duotone(src: Raster, pair: { dark: Rgb; light: Rgb }): Raster {
  const { dark, light } = pair;
  return mapRgb(src, (r, g, b, out) => {
    const t = luma(r, g, b) / 255;
    for (let c = 0; c < 3; c++) out[c] = dark[c]! + t * (light[c]! - dark[c]!);
  });
}

/**
 * A single-colour tint that keeps each pixel's luma. The pixel gets the
 * tint's colour (its difference from grey) added to its own grey, scaled down
 * towards black and white so nothing clips: full colour where the pixel is as
 * bright as the tint, none at pure black or pure white. Since the tint's
 * difference from grey has a luma of zero, the pixel's luma does not change.
 * `amount` blends the result with the original.
 */
export function colorize(src: Raster, tint: { colour: Rgb; amount: number }): Raster {
  const t = tint.colour;
  const ty = luma(t[0]!, t[1]!, t[2]!);
  return mapRgb(src, (r, g, b, out) => {
    const y = luma(r, g, b);
    const room = y <= ty ? (ty > 0 ? y / ty : 0) : ty < 255 ? (255 - y) / (255 - ty) : 0;
    const rgb = [r, g, b];
    for (let c = 0; c < 3; c++) {
      const tinted = y + (t[c]! - ty) * room;
      out[c] = rgb[c]! + tint.amount * (tinted - rgb[c]!);
    }
  });
}

export type ColourVision = 'protanopia' | 'deuteranopia' | 'tritanopia' | 'achromatopsia';

/**
 * Machado, Oliveira and Fernandes (2009), "A Physiologically-based Model for
 * Simulation of Color Vision Deficiency", the matrices at severity 1.0 (the
 * cone type missing entirely). Row-major, applied to linear RGB. Each row sums
 * to 1, so greys stay grey.
 */
const MACHADO: Record<Exclude<ColourVision, 'achromatopsia'>, readonly number[]> = {
  protanopia: [0.152286, 1.052583, -0.204868, 0.114503, 0.786281, 0.099216, -0.003882, -0.048116, 1.051998],
  deuteranopia: [0.367322, 0.860646, -0.227968, 0.280085, 0.672501, 0.047413, -0.01182, 0.04294, 0.968881],
  tritanopia: [1.255528, -0.076749, -0.178779, -0.078411, 0.930809, 0.147602, 0.004733, 0.691367, 0.3039],
};

/** sRGB value to linear light, per IEC 61966-2-1. */
const TO_LINEAR = Float64Array.from({ length: 256 }, (_, v) => {
  const s = v / 255;
  return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
});

function toSrgb(linear: number): number {
  const l = Math.min(1, Math.max(0, linear));
  return 255 * (l <= 0.0031308 ? 12.92 * l : 1.055 * l ** (1 / 2.4) - 0.055);
}

/**
 * How the picture looks to someone with this kind of colour blindness. The
 * values are decoded to linear RGB, the matrix applied, and the result
 * encoded back to sRGB. Achromatopsia (no working cones) is the relative
 * luminance of the light, Rec. 709 weights on linear values, as grey.
 */
export function simulateCvd(src: Raster, kind: ColourVision): Raster {
  const m = kind === 'achromatopsia' ? null : MACHADO[kind];
  return mapRgb(src, (r, g, b, out) => {
    const lr = TO_LINEAR[r]!;
    const lg = TO_LINEAR[g]!;
    const lb = TO_LINEAR[b]!;
    if (!m) {
      out[0] = out[1] = out[2] = toSrgb(0.2126 * lr + 0.7152 * lg + 0.0722 * lb);
      return;
    }
    out[0] = toSrgb(m[0]! * lr + m[1]! * lg + m[2]! * lb);
    out[1] = toSrgb(m[3]! * lr + m[4]! * lg + m[5]! * lb);
    out[2] = toSrgb(m[6]! * lr + m[7]! * lg + m[8]! * lb);
  });
}
