/**
 * Effects that rearrange or requantise pixels rather than filter them:
 * dithering, pixel sorting and the fisheye lens. Pure functions over a Raster,
 * run by the image-effect worker through ./registry-art.
 */
import { blankLike, type Raster } from './raster';
import { luma } from './effects';

type Rgb = readonly [number, number, number];

/** Fixed palettes, each named for the look it gives. */
export const DITHER_PALETTES = {
  bw: [[0, 0, 0], [255, 255, 255]],
  gray4: [[0, 0, 0], [85, 85, 85], [170, 170, 170], [255, 255, 255]],
  handheld: [[15, 56, 15], [48, 98, 48], [139, 172, 15], [155, 188, 15]],
  cga: [[0, 0, 0], [85, 255, 255], [255, 85, 255], [255, 255, 255]],
  rgb8: [[0, 0, 0], [255, 0, 0], [0, 255, 0], [0, 0, 255], [255, 255, 0], [255, 0, 255], [0, 255, 255], [255, 255, 255]],
} satisfies Record<string, readonly Rgb[]>;

export type DitherPalette = keyof typeof DITHER_PALETTES;
export type DitherMethod = 'floyd' | 'atkinson' | 'ordered';

export interface DitherOptions {
  palette: DitherPalette;
  method: DitherMethod;
  /** Size of one dither dot in pixels; the image is dithered at 1/dot scale and drawn back in blocks. */
  dot: number;
}

const BAYER4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16 - 0.5);

/** Weighted RGB distance; green counts most, as in luma, so greys pick the right step. */
function nearest(pal: readonly Rgb[], r: number, g: number, b: number): Rgb {
  let best = pal[0]!;
  let bestD = Infinity;
  for (const c of pal) {
    const dr = r - c[0], dg = g - c[1], db = b - c[2];
    const d = 2 * dr * dr + 4 * dg * dg + 3 * db * db;
    if (d < bestD) { bestD = d; best = c; }
  }
  return best;
}

/** Floyd-Steinberg and Atkinson as [dx, dy, weight]. Atkinson spreads only 6/8, which keeps highlights clean. */
const KERNELS: Record<'floyd' | 'atkinson', readonly Rgb[]> = {
  floyd: [[1, 0, 7 / 16], [-1, 1, 3 / 16], [0, 1, 5 / 16], [1, 1, 1 / 16]],
  atkinson: [[1, 0, 1 / 8], [2, 0, 1 / 8], [-1, 1, 1 / 8], [0, 1, 1 / 8], [1, 1, 1 / 8], [0, 2, 1 / 8]],
};

export function dither(src: Raster, opt: DitherOptions): Raster {
  const { width: w, height: h, data: s } = src;
  const dot = Math.max(1, Math.round(opt.dot));
  const pal = DITHER_PALETTES[opt.palette];
  const sw = Math.ceil(w / dot), sh = Math.ceil(h / dot);
  // Average each dot's block, weighted by alpha so transparent edges do not darken it.
  const buf = new Float32Array(sw * sh * 3);
  for (let by = 0; by < sh; by++) {
    for (let bx = 0; bx < sw; bx++) {
      let r = 0, g = 0, b = 0, a = 0;
      for (let y = by * dot; y < Math.min(h, (by + 1) * dot); y++) {
        for (let x = bx * dot; x < Math.min(w, (bx + 1) * dot); x++) {
          const k = (y * w + x) * 4, al = s[k + 3]! + 1;
          r += s[k]! * al; g += s[k + 1]! * al; b += s[k + 2]! * al; a += al;
        }
      }
      const o = (by * sw + bx) * 3;
      buf[o] = r / a; buf[o + 1] = g / a; buf[o + 2] = b / a;
    }
  }
  const idx = new Uint8Array(sw * sh);
  const spread = 256 / Math.sqrt(pal.length);
  for (let y = 0; y < sh; y++) {
    for (let x = 0; x < sw; x++) {
      const o = (y * sw + x) * 3;
      let r = buf[o]!, g = buf[o + 1]!, b = buf[o + 2]!;
      if (opt.method === 'ordered') {
        const t = BAYER4[(y & 3) * 4 + (x & 3)]! * spread;
        r += t; g += t; b += t;
      }
      const c = nearest(pal, r, g, b);
      idx[y * sw + x] = (pal as readonly Rgb[]).indexOf(c);
      if (opt.method !== 'ordered') {
        const er = r - c[0], eg = g - c[1], eb = b - c[2];
        for (const [dx, dy, wt] of KERNELS[opt.method]) {
          const nx = x + dx, ny = y + dy;
          if (nx < 0 || nx >= sw || ny >= sh) continue;
          const n = (ny * sw + nx) * 3;
          buf[n] = buf[n]! + er * wt; buf[n + 1] = buf[n + 1]! + eg * wt; buf[n + 2] = buf[n + 2]! + eb * wt;
        }
      }
    }
  }
  const out = blankLike(src);
  const d = out.data;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const c = pal[idx[Math.floor(y / dot) * sw + Math.floor(x / dot)]!]!;
      const k = (y * w + x) * 4;
      d[k] = c[0]; d[k + 1] = c[1]; d[k + 2] = c[2]; d[k + 3] = s[k + 3]!;
    }
  }
  return out;
}

export type SortKey = 'brightness' | 'hue' | 'saturation';

export interface PixelSortOptions {
  by: SortKey;
  axis: 'rows' | 'columns';
  /** Pixels whose brightness (0 to 255) lies inside low..high form the runs that get sorted; the rest stay put. */
  low: number;
  high: number;
}

function keyOf(by: SortKey, r: number, g: number, b: number): number {
  if (by === 'brightness') return luma(r, g, b);
  const max = Math.max(r, g, b), min = Math.min(r, g, b), c = max - min;
  if (by === 'saturation') return max === 0 ? 0 : c / max;
  if (c === 0) return -1;
  const hue = max === r ? ((g - b) / c + 6) % 6 : max === g ? (b - r) / c + 2 : (r - g) / c + 4;
  return hue;
}

export function pixelSort(src: Raster, opt: PixelSortOptions): Raster {
  const { width: w, height: h, data: s } = src;
  const out: Raster = { width: w, height: h, data: new Uint8ClampedArray(s) };
  const d = out.data;
  const lines = opt.axis === 'rows' ? h : w;
  const len = opt.axis === 'rows' ? w : h;
  const at = (line: number, i: number) => (opt.axis === 'rows' ? line * w + i : i * w + line) * 4;
  const inRange = (k: number) => {
    const l = luma(s[k]!, s[k + 1]!, s[k + 2]!);
    return s[k + 3]! > 0 && l >= opt.low && l <= opt.high;
  };
  const run: { key: number; px: number }[] = [];
  for (let line = 0; line < lines; line++) {
    let i = 0;
    while (i < len) {
      if (!inRange(at(line, i))) { i++; continue; }
      const start = i;
      run.length = 0;
      while (i < len && inRange(at(line, i))) {
        const k = at(line, i);
        run.push({ key: keyOf(opt.by, s[k]!, s[k + 1]!, s[k + 2]!), px: k });
        i++;
      }
      run.sort((a, b) => a.key - b.key);
      for (let j = 0; j < run.length; j++) {
        const from = run[j]!.px, to = at(line, start + j);
        d[to] = s[from]!; d[to + 1] = s[from + 1]!; d[to + 2] = s[from + 2]!; d[to + 3] = s[from + 3]!;
      }
    }
  }
  return out;
}

/**
 * A round lens centred on the image, as wide as its short side. Positive
 * strength bulges (magnifies the middle), negative pinches. A pixel at
 * distance d (0 at the centre, 1 at the rim) samples from d^(1 + strength),
 * so the rim and everything outside it stay where they were.
 */
export function fisheye(src: Raster, strength: number): Raster {
  const { width: w, height: h, data: s } = src;
  const out: Raster = { width: w, height: h, data: new Uint8ClampedArray(s) };
  if (strength === 0) return out;
  const e = 1 + Math.max(-0.8, Math.min(2, strength));
  const d = out.data;
  const cx = (w - 1) / 2, cy = (h - 1) / 2, R = Math.min(w, h) / 2;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const dx = x - cx, dy = y - cy;
      const dist = Math.hypot(dx, dy) / R;
      if (dist >= 1 || dist === 0) continue;
      const f = Math.pow(dist, e) / dist;
      const sx = cx + dx * f, sy = cy + dy * f;
      const x0 = Math.floor(sx), y0 = Math.floor(sy);
      const x1 = Math.min(w - 1, x0 + 1), y1 = Math.min(h - 1, y0 + 1);
      const fx = sx - x0, fy = sy - y0;
      const k = (y * w + x) * 4;
      for (let c = 0; c < 4; c++) {
        const a = s[(y0 * w + x0) * 4 + c]!, b = s[(y0 * w + x1) * 4 + c]!;
        const p = s[(y1 * w + x0) * 4 + c]!, q = s[(y1 * w + x1) * 4 + c]!;
        d[k + c] = Math.round((a * (1 - fx) + b * fx) * (1 - fy) + (p * (1 - fx) + q * fx) * fy);
      }
    }
  }
  return out;
}
