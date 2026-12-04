/**
 * Pixel effects: each one a pure function from a Raster to a new Raster.
 *
 * The input is never changed and alpha is always carried through untouched,
 * so a transparent PNG keeps its transparency whatever the effect.
 *
 * Colour maths runs on the stored (gamma-encoded) values, which is what CSS
 * filters and every common editor do. That makes "grey" here luma, not
 * physical luminance, and keeps the result matching what people expect from
 * the same filter elsewhere.
 */
import { blankLike, type Raster } from './raster';

/**
 * Rec. 709 luma weights (ITU-R BT.709), the ones sRGB shares. The older
 * Rec. 601 weights (0.299, 0.587, 0.114) come from analogue TV and make reds
 * and blues look a little too bright for a modern screen image.
 */
export const LUMA_709 = [0.2126, 0.7152, 0.0722] as const;

export function luma(r: number, g: number, b: number): number {
  return LUMA_709[0] * r + LUMA_709[1] * g + LUMA_709[2] * b;
}

/** Applies `fn` to each pixel's RGB; alpha is copied across. */
function mapRgb(src: Raster, fn: (r: number, g: number, b: number, out: Float64Array) => void): Raster {
  const out = blankLike(src);
  const s = src.data;
  const d = out.data;
  const px = new Float64Array(3);
  for (let i = 0; i < s.length; i += 4) {
    fn(s[i]!, s[i + 1]!, s[i + 2]!, px);
    d[i] = Math.round(px[0]!);
    d[i + 1] = Math.round(px[1]!);
    d[i + 2] = Math.round(px[2]!);
    d[i + 3] = s[i + 3]!;
  }
  return out;
}

/** Grey by Rec. 709 luma. `amount` 1 is full black and white; 0.5 is half way. */
export function grayscale(src: Raster, amount: number): Raster {
  return mapRgb(src, (r, g, b, out) => {
    const y = luma(r, g, b);
    out[0] = r + amount * (y - r);
    out[1] = g + amount * (y - g);
    out[2] = b + amount * (y - b);
  });
}

/**
 * The sepia matrix used by CSS sepia() (W3C Filter Effects) and most editors:
 *   R' = 0.393 R + 0.769 G + 0.189 B
 *   G' = 0.349 R + 0.686 G + 0.168 B
 *   B' = 0.272 R + 0.534 G + 0.131 B
 * A lower amount blends the matrix with the identity before applying it, as
 * the CSS function does, and the result is clipped to 0..255.
 */
const SEPIA = [0.393, 0.769, 0.189, 0.349, 0.686, 0.168, 0.272, 0.534, 0.131] as const;

export function sepia(src: Raster, amount: number): Raster {
  const m = SEPIA.map((v, i) => (i % 4 === 0 ? 1 : 0) + amount * (v - (i % 4 === 0 ? 1 : 0)));
  return mapRgb(src, (r, g, b, out) => {
    out[0] = m[0]! * r + m[1]! * g + m[2]! * b;
    out[1] = m[3]! * r + m[4]! * g + m[5]! * b;
    out[2] = m[6]! * r + m[7]! * g + m[8]! * b;
  });
}

/** A negative: each channel v becomes 255 - v. 'mono' inverts the grey version. */
export function invert(src: Raster, mode: 'colour' | 'mono'): Raster {
  return mapRgb(src, (r, g, b, out) => {
    if (mode === 'mono') {
      out[0] = out[1] = out[2] = 255 - luma(r, g, b);
      return;
    }
    out[0] = 255 - r;
    out[1] = 255 - g;
    out[2] = 255 - b;
  });
}

/** Normalised Gaussian weights out to three sigma each side. */
export function gaussianKernel(sigma: number): Float32Array {
  const radius = Math.max(1, Math.ceil(sigma * 3));
  const k = new Float32Array(radius * 2 + 1);
  let sum = 0;
  for (let i = -radius; i <= radius; i++) {
    const w = Math.exp(-(i * i) / (2 * sigma * sigma));
    k[i + radius] = w;
    sum += w;
  }
  for (let i = 0; i < k.length; i++) k[i]! /= sum;
  return k;
}

/**
 * Widths of three box filters whose combined variance matches a Gaussian of
 * this sigma (the usual "three box blurs" construction, after Kovesi and
 * Kutskir). Three passes are already visually indistinguishable from a true
 * Gaussian, and each pass costs the same whatever the width.
 */
export function boxSizesForGauss(sigma: number, passes = 3): number[] {
  const ideal = Math.sqrt((12 * sigma * sigma) / passes + 1);
  let lower = Math.floor(ideal);
  if (lower % 2 === 0) lower--;
  const upper = lower + 2;
  const m = Math.round(
    (12 * sigma * sigma - passes * lower * lower - 4 * passes * lower - 3 * passes) / (-4 * lower - 4),
  );
  return Array.from({ length: passes }, (_, i) => (i < m ? lower : upper));
}

/** One box-filter pass of radius `r` along rows or columns, repeating the edge pixel. */
export function boxPass(src: Float32Array, dst: Float32Array, w: number, h: number, r: number, horizontal: boolean): void {
  const lines = horizontal ? h : w;
  const n = horizontal ? w : h;
  const step = horizontal ? 1 : w;
  const scale = 1 / (2 * r + 1);
  for (let line = 0; line < lines; line++) {
    const base = horizontal ? line * w : line;
    const at = (i: number) => src[base + Math.min(n - 1, Math.max(0, i)) * step]!;
    let sum = 0;
    for (let i = -r; i <= r; i++) sum += at(i);
    for (let i = 0; i < n; i++) {
      dst[base + i * step] = sum * scale;
      sum += at(i + r + 1) - at(i - r);
    }
  }
}

function convolvePass(src: Float32Array, dst: Float32Array, w: number, h: number, k: Float32Array, horizontal: boolean): void {
  const radius = (k.length - 1) / 2;
  const lines = horizontal ? h : w;
  const n = horizontal ? w : h;
  const step = horizontal ? 1 : w;
  for (let line = 0; line < lines; line++) {
    const base = horizontal ? line * w : line;
    for (let i = 0; i < n; i++) {
      let sum = 0;
      for (let j = -radius; j <= radius; j++) {
        const at = Math.min(n - 1, Math.max(0, i + j));
        sum += src[base + at * step]! * k[j + radius]!;
      }
      dst[base + i * step] = sum;
    }
  }
}

/**
 * Up to this sigma the true Gaussian kernel is cheap enough (19 taps); past it
 * the cost grows with the radius, so three box passes take over.
 */
const EXACT_SIGMA = 3;

/** Blur one float plane in place, using `scratch` (same length) as working space. */
function blurPlane(plane: Float32Array, scratch: Float32Array, w: number, h: number, sigma: number): void {
  if (sigma <= EXACT_SIGMA) {
    const k = gaussianKernel(sigma);
    convolvePass(plane, scratch, w, h, k, true);
    convolvePass(scratch, plane, w, h, k, false);
    return;
  }
  for (const size of boxSizesForGauss(sigma)) {
    const r = (size - 1) / 2;
    boxPass(plane, scratch, w, h, r, true);
    boxPass(scratch, plane, w, h, r, false);
  }
}

/**
 * Hands each blurred colour channel to `use` as a float plane.
 *
 * Colour is weighted by alpha before blurring and divided by the blurred alpha
 * after. Without that, the hidden colour of transparent pixels (usually black)
 * bleeds into the edges of whatever is opaque and leaves a dark fringe.
 */
function eachBlurredChannel(src: Raster, sigma: number, use: (channel: number, plane: Float32Array) => void): void {
  const { width: w, height: h, data: s } = src;
  const n = w * h;
  const alpha = new Float32Array(n);
  const plane = new Float32Array(n);
  const scratch = new Float32Array(n);
  for (let p = 0; p < n; p++) alpha[p] = s[p * 4 + 3]! / 255;
  const weights = Float32Array.from(alpha);
  blurPlane(weights, scratch, w, h, sigma);
  for (let c = 0; c < 3; c++) {
    for (let p = 0; p < n; p++) plane[p] = s[p * 4 + c]! * alpha[p]!;
    blurPlane(plane, scratch, w, h, sigma);
    for (let p = 0; p < n; p++) plane[p] = weights[p]! > 1e-6 ? plane[p]! / weights[p]! : s[p * 4 + c]!;
    use(c, plane);
  }
}

/** A Gaussian blur of this sigma, in pixels of this raster. */
export function blur(src: Raster, sigma: number): Raster {
  if (!(sigma > 0)) return { ...src, data: src.data.slice() };
  const out = blankLike(src);
  const d = out.data;
  eachBlurredChannel(src, sigma, (c, plane) => {
    for (let p = 0; p < plane.length; p++) d[p * 4 + c] = Math.round(plane[p]!);
  });
  for (let i = 3; i < d.length; i += 4) d[i] = src.data[i]!;
  return out;
}

/**
 * Unsharp mask: v + amount x (v - Gaussian(v, sigma)). Edges get pushed apart
 * by the difference from their blurred neighbourhood; flat areas, where that
 * difference is zero, stay exactly as they were.
 */
export function sharpen(src: Raster, amount: number, sigma: number): Raster {
  const out = blankLike(src);
  const s = src.data;
  const d = out.data;
  eachBlurredChannel(src, sigma, (c, plane) => {
    for (let p = 0; p < plane.length; p++) {
      const v = s[p * 4 + c]!;
      d[p * 4 + c] = Math.round(v + amount * (v - plane[p]!));
    }
  });
  for (let i = 3; i < d.length; i += 4) d[i] = s[i]!;
  return out;
}

/** Each channel snapped to the nearest of `levels` evenly spaced values from 0 to 255. */
export function posterize(src: Raster, levels: number): Raster {
  const step = 255 / (Math.max(2, Math.round(levels)) - 1);
  const snap = (v: number) => Math.round(Math.round(v / step) * step);
  return mapRgb(src, (r, g, b, out) => {
    out[0] = snap(r);
    out[1] = snap(g);
    out[2] = snap(b);
  });
}

/** White where the 8-bit luma reaches `level`, black below it. */
export function threshold(src: Raster, level: number): Raster {
  return mapRgb(src, (r, g, b, out) => {
    out[0] = out[1] = out[2] = Math.round(luma(r, g, b)) >= level ? 255 : 0;
  });
}

/**
 * Otsu's method: the level that best separates the luma histogram into two
 * groups (the one that maximises the variance between them). On a scan that
 * is ink and paper. Fully transparent pixels are not part of the picture and
 * are left out.
 */
export function otsuLevel(src: Raster): number {
  const hist = new Float64Array(256);
  const s = src.data;
  let total = 0;
  for (let i = 0; i < s.length; i += 4) {
    if (s[i + 3] === 0) continue;
    hist[Math.round(luma(s[i]!, s[i + 1]!, s[i + 2]!))]!++;
    total++;
  }
  let sum = 0;
  for (let t = 0; t < 256; t++) sum += t * hist[t]!;
  let weightBelow = 0;
  let sumBelow = 0;
  let best = -1;
  let bestSpread = -1;
  for (let t = 0; t < 256; t++) {
    weightBelow += hist[t]!;
    if (weightBelow === 0) continue;
    const weightAbove = total - weightBelow;
    if (weightAbove === 0) break;
    sumBelow += t * hist[t]!;
    const diff = sumBelow / weightBelow - (sum - sumBelow) / weightAbove;
    const spread = weightBelow * weightAbove * diff * diff;
    if (spread > bestSpread) {
      bestSpread = spread;
      best = t;
    }
  }
  // One flat colour has nothing to separate; the middle is as good as any.
  return best < 0 ? 128 : best + 1;
}
