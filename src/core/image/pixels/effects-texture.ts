/**
 * Texture effects: relief, outlines, grain, blocks, print dots and pencil.
 * Each one a pure function from a Raster to a new Raster, on the same terms
 * as ./effects: the input is never changed and alpha is carried through.
 *
 * Sizes here are in pixels of the raster they get. The registry entries in
 * ./registry-texture turn a share of the long side into pixels, so the small
 * preview and the full-size download get the same look.
 */
import { blankLike, type Raster } from './raster';
import { blur, grayscale, invert, luma } from './effects';
import { seededRandom } from '../../css/blob';

/** Luma of every pixel, as floats, so kernels work before any rounding. */
function lumaPlane(src: Raster): Float32Array {
  const s = src.data;
  const out = new Float32Array(src.width * src.height);
  for (let p = 0; p < out.length; p++) out[p] = luma(s[p * 4]!, s[p * 4 + 1]!, s[p * 4 + 2]!);
  return out;
}

function channelPlane(src: Raster, c: number): Float32Array {
  const s = src.data;
  const out = new Float32Array(src.width * src.height);
  for (let p = 0; p < out.length; p++) out[p] = s[p * 4 + c]!;
  return out;
}

const clampTo = (v: number, n: number) => (v < 0 ? 0 : v >= n ? n - 1 : v);

/**
 * A 3x3 kernel whose taps sit `step` pixels apart, edges repeated. The step
 * widens the kernel with the image, so a preview and the full-size photo show
 * relief and outlines of the same size relative to the picture.
 */
function convolve3(plane: Float32Array, w: number, h: number, k: readonly number[], step: number): Float32Array {
  const out = new Float32Array(w * h);
  for (let y = 0; y < h; y++) {
    const rows = [clampTo(y - step, h) * w, y * w, clampTo(y + step, h) * w];
    for (let x = 0; x < w; x++) {
      const cols = [clampTo(x - step, w), x, clampTo(x + step, w)];
      let sum = 0;
      for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) sum += k[j * 3 + i]! * plane[rows[j]! + cols[i]!]!;
      out[y * w + x] = sum;
    }
  }
  return out;
}

export type LightFrom = 'top-left' | 'top' | 'top-right' | 'left' | 'right' | 'bottom-left' | 'bottom' | 'bottom-right';

const LIGHT: Record<LightFrom, [number, number]> = {
  'top-left': [-1, -1],
  top: [0, -1],
  'top-right': [1, -1],
  left: [-1, 0],
  right: [1, 0],
  'bottom-left': [-1, 1],
  bottom: [0, 1],
  'bottom-right': [1, 1],
};

/**
 * Relief: brightness is read as height, and a slope that faces the light gets
 * lighter than mid-grey (128), one that faces away gets darker. The kernel is
 * the classic 3x3 emboss: +1 on the three taps away from the light, -1 on the
 * three towards it. It is divided by 3, so depth 1 adds the plain difference
 * in brightness across the pixel.
 */
export function emboss(src: Raster, from: LightFrom, depth: number, step: number): Raster {
  const [lx, ly] = LIGHT[from];
  const k: number[] = [];
  for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) k.push(Math.sign(-(i * lx + j * ly)) / 3);
  const relief = convolve3(lumaPlane(src), src.width, src.height, k, step);
  const out = blankLike(src);
  const d = out.data;
  for (let p = 0; p < relief.length; p++) {
    d[p * 4] = d[p * 4 + 1] = d[p * 4 + 2] = Math.round(128 + depth * relief[p]!);
    d[p * 4 + 3] = src.data[p * 4 + 3]!;
  }
  return out;
}

const SOBEL_X = [-1, 0, 1, -2, 0, 2, -1, 0, 1] as const;
const SOBEL_Y = [-1, -2, -1, 0, 0, 0, 1, 2, 1] as const;

/** Sobel gradient magnitude, over 4 so a full black-to-white step reads 255 at gain 1. */
function sobel(plane: Float32Array, w: number, h: number, gain: number, step: number): Float32Array {
  const gx = convolve3(plane, w, h, SOBEL_X, step);
  const gy = convolve3(plane, w, h, SOBEL_Y, step);
  for (let p = 0; p < gx.length; p++) gx[p] = Math.min(255, (Math.hypot(gx[p]!, gy[p]!) / 4) * gain);
  return gx;
}

export type EdgeMode = 'dark-on-white' | 'light-on-black' | 'colour';

/**
 * Outlines by the Sobel operator: how fast brightness changes across each
 * pixel. 'colour' runs it on red, green and blue apart, so an edge between
 * two colours of the same brightness still shows, in its own colour.
 */
export function edges(src: Raster, mode: EdgeMode, gain: number, step: number): Raster {
  const { width: w, height: h } = src;
  const out = blankLike(src);
  const d = out.data;
  if (mode === 'colour') {
    for (let c = 0; c < 3; c++) {
      const m = sobel(channelPlane(src, c), w, h, gain, step);
      for (let p = 0; p < m.length; p++) d[p * 4 + c] = Math.round(m[p]!);
    }
  } else {
    const m = sobel(lumaPlane(src), w, h, gain, step);
    for (let p = 0; p < m.length; p++) {
      const v = Math.round(m[p]!);
      d[p * 4] = d[p * 4 + 1] = d[p * 4 + 2] = mode === 'dark-on-white' ? 255 - v : v;
    }
  }
  for (let i = 3; i < d.length; i += 4) d[i] = src.data[i]!;
  return out;
}

export const GRAIN_SEED = 'yappykit-film-grain';

/**
 * Monochrome film grain: one shift, up to `strength` levels either way, added
 * to all three channels, so it reads as grain rather than coloured speckle.
 *
 * The noise is value noise on a grid `cell` pixels apart. Each grid row j
 * takes its values in order from the site's seeded generator, seeded with
 * GRAIN_SEED and j, so the grain is the same on every run and every machine.
 * Between grid points it is blended with a smoothstep. Because the grid
 * scales with the image, the preview shows the same grain as the download.
 */
export function grain(src: Raster, strength: number, cell: number): Raster {
  const { width: w, height: h, data: s } = src;
  const out = blankLike(src);
  const d = out.data;
  const c = Math.max(1, cell);
  const cols = Math.floor((w - 1) / c) + 2;
  const rows = new Map<number, Float32Array>();
  const latticeRow = (j: number) => {
    let r = rows.get(j);
    if (!r) {
      const next = seededRandom(`${GRAIN_SEED}:${j}`);
      r = new Float32Array(cols);
      for (let i = 0; i < cols; i++) r[i] = next() * 2 - 1;
      // Only the two rows around the current pixel row are ever needed.
      rows.delete(j - 2);
      rows.set(j, r);
    }
    return r;
  };
  const fade = (t: number) => t * t * (3 - 2 * t);
  for (let y = 0; y < h; y++) {
    const fy = y / c;
    const j = Math.floor(fy);
    const sy = fade(fy - j);
    const top = latticeRow(j);
    const bottom = latticeRow(j + 1);
    for (let x = 0; x < w; x++) {
      const fx = x / c;
      const i = Math.floor(fx);
      const sx = fade(fx - i);
      const upper = top[i]! + sx * (top[i + 1]! - top[i]!);
      const lower = bottom[i]! + sx * (bottom[i + 1]! - bottom[i]!);
      const shift = (upper + sy * (lower - upper)) * strength;
      const k = (y * w + x) * 4;
      d[k] = Math.round(s[k]! + shift);
      d[k + 1] = Math.round(s[k + 1]! + shift);
      d[k + 2] = Math.round(s[k + 2]! + shift);
      d[k + 3] = s[k + 3]!;
    }
  }
  return out;
}

/**
 * Square blocks of `block` pixels from the top-left corner, each filled with
 * its average colour. Colour is weighted by alpha, as in blur, so the hidden
 * colour of transparent pixels does not tint the block.
 */
export function pixelate(src: Raster, block: number): Raster {
  const { width: w, height: h, data: s } = src;
  const b = Math.max(1, Math.round(block));
  const out = blankLike(src);
  const d = out.data;
  for (let by = 0; by < h; by += b) {
    for (let bx = 0; bx < w; bx += b) {
      const x1 = Math.min(w, bx + b);
      const y1 = Math.min(h, by + b);
      let r = 0, g = 0, bl = 0, a = 0;
      for (let y = by; y < y1; y++) {
        for (let x = bx; x < x1; x++) {
          const k = (y * w + x) * 4;
          const al = s[k + 3]!;
          r += s[k]! * al;
          g += s[k + 1]! * al;
          bl += s[k + 2]! * al;
          a += al;
        }
      }
      const n = (x1 - bx) * (y1 - by);
      const px = a > 0 ? [r / a, g / a, bl / a] : [0, 0, 0];
      for (let y = by; y < y1; y++) {
        for (let x = bx; x < x1; x++) {
          const k = (y * w + x) * 4;
          d[k] = Math.round(px[0]!);
          d[k + 1] = Math.round(px[1]!);
          d[k + 2] = Math.round(px[2]!);
          d[k + 3] = Math.round(a / n);
        }
      }
    }
  }
  return out;
}

/**
 * The share of a square cell (side `cell`) covered by a dot of this radius
 * centred in it. Past half the side the circle is clipped by the cell's four
 * sides; past half the diagonal it covers the cell.
 */
export function dotArea(radius: number, cell: number): number {
  const a = cell / 2;
  if (radius <= 0) return 0;
  if (radius >= a * Math.SQRT2) return 1;
  let area = Math.PI * radius * radius;
  if (radius > a) area -= 4 * (radius * radius * Math.acos(a / radius) - a * Math.sqrt(radius * radius - a * a));
  return area / (cell * cell);
}

/** The radius whose dot covers `darkness` (0 to 1) of the cell: the inverse of dotArea. */
export function dotRadius(darkness: number, cell: number): number {
  const a = cell / 2;
  if (darkness <= Math.PI / 4) return cell * Math.sqrt(darkness / Math.PI);
  let lo = a;
  let hi = a * Math.SQRT2;
  for (let n = 0; n < 50; n++) {
    const mid = (lo + hi) / 2;
    if (dotArea(mid, cell) < darkness) lo = mid;
    else hi = mid;
  }
  return (lo + hi) / 2;
}

/** Below this, a cell is paper; above 1 minus this, solid ink. Float luma of white is not exactly 255. */
const NO_INK = 1e-6;

/**
 * One screen: a grid of cells `cell` pixels wide, turned by `angle` degrees.
 * Each cell gets one dot whose area is the cell's average ink, and every
 * pixel gets the share of it the dot covers. The dot edge is a one-pixel
 * ramp, which is the anti-aliasing.
 */
function screen(ink: Float32Array, weight: Float32Array, w: number, h: number, cell: number, angle: number): Float32Array {
  const n = w * h;
  const cos = Math.cos((angle * Math.PI) / 180);
  const sin = Math.sin((angle * Math.PI) / 180);
  const u = new Float32Array(n);
  const v = new Float32Array(n);
  let umin = Infinity, vmin = Infinity, umax = -Infinity, vmax = -Infinity;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const p = y * w + x;
      const px = x + 0.5;
      const py = y + 0.5;
      u[p] = (px * cos + py * sin) / cell;
      v[p] = (py * cos - px * sin) / cell;
      umin = Math.min(umin, u[p]!);
      vmin = Math.min(vmin, v[p]!);
      umax = Math.max(umax, u[p]!);
      vmax = Math.max(vmax, v[p]!);
    }
  }
  const i0 = Math.floor(umin);
  const j0 = Math.floor(vmin);
  const cw = Math.floor(umax) - i0 + 1;
  const ch = Math.floor(vmax) - j0 + 1;
  const index = new Int32Array(n);
  const sum = new Float64Array(cw * ch);
  const total = new Float64Array(cw * ch);
  for (let p = 0; p < n; p++) {
    const c = (Math.floor(v[p]!) - j0) * cw + (Math.floor(u[p]!) - i0);
    index[p] = c;
    sum[c]! += ink[p]! * weight[p]!;
    total[c]! += weight[p]!;
  }
  const radius = new Float64Array(cw * ch);
  for (let c = 0; c < radius.length; c++) {
    const dark = total[c]! > 0 ? sum[c]! / total[c]! : 0;
    radius[c] = dark <= NO_INK ? -1 : dark >= 1 - NO_INK ? Infinity : dotRadius(dark, cell);
  }
  const cover = new Float32Array(n);
  for (let p = 0; p < n; p++) {
    const r = radius[index[p]!]!;
    if (r < 0) continue;
    const du = (u[p]! - Math.floor(u[p]!) - 0.5) * cell;
    const dv = (v[p]! - Math.floor(v[p]!) - 0.5) * cell;
    cover[p] = Math.min(1, Math.max(0, r - Math.hypot(du, dv) + 0.5));
  }
  return cover;
}

export type HalftoneMode = 'mono' | 'cmyk';

/**
 * Screen angles from print: black at 45 degrees, where the eye notices the
 * grid least; cyan 15, magenta 75 and yellow, the faintest, at 0. Keeping
 * the screens apart stops them beating into a moire pattern.
 */
export const SCREEN_ANGLES: Record<HalftoneMode, readonly number[]> = { mono: [45], cmyk: [15, 75, 0, 45] };

/**
 * Newspaper dots. 'mono' prints black ink by darkness. 'cmyk' splits each
 * pixel into cyan, magenta, yellow and black by the simple formula (black is
 * what all three share, K = 1 - max(R, G, B)), screens each ink, and lays the
 * inks over white paper by multiplying. It is a look, not a press separation:
 * no colour profile or ink limit is involved.
 */
export function halftone(src: Raster, mode: HalftoneMode, cell: number, angles = SCREEN_ANGLES[mode]): Raster {
  const { width: w, height: h, data: s } = src;
  const n = w * h;
  const weight = new Float32Array(n);
  for (let p = 0; p < n; p++) weight[p] = s[p * 4 + 3]! / 255;
  const out = blankLike(src);
  const d = out.data;
  if (mode === 'mono') {
    const ink = lumaPlane(src).map((l) => 1 - l / 255);
    const cover = screen(ink, weight, w, h, cell, angles[0]!);
    for (let p = 0; p < n; p++) d[p * 4] = d[p * 4 + 1] = d[p * 4 + 2] = Math.round(255 * (1 - cover[p]!));
  } else {
    const inks = [0, 1, 2, 3].map(() => new Float32Array(n));
    for (let p = 0; p < n; p++) {
      const r = s[p * 4]! / 255;
      const g = s[p * 4 + 1]! / 255;
      const b = s[p * 4 + 2]! / 255;
      const k = 1 - Math.max(r, g, b);
      const rest = 1 - k;
      inks[0]![p] = rest > 0 ? (1 - r - k) / rest : 0;
      inks[1]![p] = rest > 0 ? (1 - g - k) / rest : 0;
      inks[2]![p] = rest > 0 ? (1 - b - k) / rest : 0;
      inks[3]![p] = k;
    }
    const [cc, mc, yc, kc] = inks.map((ink, i) => screen(ink, weight, w, h, cell, angles[i]!));
    for (let p = 0; p < n; p++) {
      const paper = 255 * (1 - kc![p]!);
      d[p * 4] = Math.round(paper * (1 - cc![p]!));
      d[p * 4 + 1] = Math.round(paper * (1 - mc![p]!));
      d[p * 4 + 2] = Math.round(paper * (1 - yc![p]!));
    }
  }
  for (let i = 3; i < d.length; i += 4) d[i] = s[i]!;
  return out;
}

/**
 * Pencil sketch by the usual recipe: grey, a blurred negative of the grey,
 * then a colour dodge of the grey by that negative: g x 255 / (255 - blurred).
 * Where nothing changes the two cancel to white paper; along an edge the
 * blurred negative lags behind and leaves a grey stroke. `depth` above 1
 * darkens the strokes by a power curve, which leaves the paper white.
 */
export function sketch(src: Raster, sigma: number, depth: number): Raster {
  const grey = grayscale(src, 1);
  const soft = blur(invert(grey, 'colour'), sigma);
  const out = blankLike(src);
  const d = out.data;
  const g = grey.data;
  const b = soft.data;
  for (let i = 0; i < d.length; i += 4) {
    const dodged = b[i]! >= 255 ? 255 : Math.min(255, (g[i]! * 255) / (255 - b[i]!));
    d[i] = d[i + 1] = d[i + 2] = Math.round(depth === 1 ? dodged : 255 * (dodged / 255) ** depth);
    d[i + 3] = src.data[i + 3]!;
  }
  return out;
}
