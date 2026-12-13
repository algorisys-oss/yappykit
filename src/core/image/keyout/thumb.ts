/**
 * A thumb impression on paper, photographed or scanned, as ink on white.
 *
 * The signature clean-up (./signature) cannot be reused: it keeps a pixel as
 * ink only when it is clearly darker than its neighbourhood, and inside an
 * over-inked thumb the neighbourhood is ink too, so a solid core comes out
 * hollow, a ring where the print was. A thumb needs its tones kept, not
 * thresholded.
 *
 * So the paper is measured instead, and divided out (flat-fielding). The
 * brightest pixel of each cell of a coarse grid is roughly the paper there;
 * a morphological closing of that grid (largest over a wide window, then
 * smallest over the same window) removes every dark region narrower than the
 * window, the print included, while following the paper's shading, which a
 * plain maximum would flatten. The grid is padded first so the edges follow
 * too. Each pixel divided by that paper is 1 on paper anywhere in the frame
 * and keeps its own darkness in the ink.
 */
import type { Raster } from '../pixels/raster';
import type { Box } from '../geometry/plan';

export interface ThumbOptions {
  /** Keep the ink's colour, or make it grey. */
  ink: 'keep' | 'black';
  /** Trim to the print, with a small margin. */
  crop: boolean;
}

export interface ThumbResult {
  raster: Raster;
  box: Box;
  /** Pixels counted as print. 0 means nothing was found. */
  inked: number;
}

/** Cells along the long side of the paper grid. */
const GRID = 48;
/** The closing window, as a share of the grid's long side: a print up to about 90% of the frame is cleared, and a closing still follows smooth shading however wide it is. */
const WINDOW = 0.45;
/** Above this share of the paper's brightness a pixel is paper, and white. */
const WHITE = 0.88;
/** Below this, after levels, a pixel counts as print for the crop. */
const PRINT = 0.7;

/** Separable running max or min over a (2r+1)-wide window of a w × h grid. */
function filter(src: Float32Array, w: number, h: number, r: number, pick: (a: number, b: number) => number): Float32Array {
  const tmp = new Float32Array(w * h);
  const out = new Float32Array(w * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    let v = src[y * w + x]!;
    for (let k = Math.max(0, x - r); k <= Math.min(w - 1, x + r); k++) v = pick(v, src[y * w + k]!);
    tmp[y * w + x] = v;
  }
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    let v = tmp[y * w + x]!;
    for (let k = Math.max(0, y - r); k <= Math.min(h - 1, y + r); k++) v = pick(v, tmp[k * w + x]!);
    out[y * w + x] = v;
  }
  return out;
}

/** Box blur of radius r, to take the steps out of the grid. */
function blur(src: Float32Array, w: number, h: number, r: number): Float32Array {
  const out = new Float32Array(w * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    let s = 0, n = 0;
    for (let j = Math.max(0, y - r); j <= Math.min(h - 1, y + r); j++) for (let i = Math.max(0, x - r); i <= Math.min(w - 1, x + r); i++) { s += src[j * w + i]!; n++; }
    out[y * w + x] = s / n;
  }
  return out;
}

/** The paper's brightness in one channel, on a gw × gh grid of cells `cell` pixels wide. */
function paperGrid(src: Raster, channel: number, cell: number, gw: number, gh: number): Float32Array {
  const grid = new Float32Array(gw * gh);
  for (let y = 0; y < src.height; y++) {
    const gy = Math.floor(y / cell);
    for (let x = 0; x < src.width; x++) {
      const g = gy * gw + Math.floor(x / cell);
      const v = src.data[(y * src.width + x) * 4 + channel]!;
      if (v > grid[g]!) grid[g] = v;
    }
  }
  const r = Math.max(2, Math.round(Math.max(gw, gh) * WINDOW));
  // Padded by r with the edge cells repeated: a window clamped at the border
  // would reach only towards the brighter side and leave the paper at a dark
  // edge grey. With the padding, the closing gives back a smooth gradient exactly.
  const pw = gw + 2 * r, ph = gh + 2 * r;
  const padded = new Float32Array(pw * ph);
  for (let y = 0; y < ph; y++) for (let x = 0; x < pw; x++) {
    padded[y * pw + x] = grid[Math.min(gh - 1, Math.max(0, y - r)) * gw + Math.min(gw - 1, Math.max(0, x - r))]!;
  }
  const closed = filter(filter(padded, pw, ph, r, Math.max), pw, ph, r, Math.min);
  const inner = new Float32Array(gw * gh);
  for (let y = 0; y < gh; y++) inner.set(closed.subarray((y + r) * pw + r, (y + r) * pw + r + gw), y * gw);
  return blur(inner, gw, gh, 2);
}

/** Bilinear sample of a grid whose cell centres sit at (i + 0.5) * cell. */
function sample(grid: Float32Array, gw: number, gh: number, cell: number, x: number, y: number): number {
  const fx = Math.min(gw - 1, Math.max(0, (x + 0.5) / cell - 0.5));
  const fy = Math.min(gh - 1, Math.max(0, (y + 0.5) / cell - 0.5));
  const x0 = Math.floor(fx), y0 = Math.floor(fy);
  const x1 = Math.min(gw - 1, x0 + 1), y1 = Math.min(gh - 1, y0 + 1);
  const tx = fx - x0, ty = fy - y0;
  const top = grid[y0 * gw + x0]! * (1 - tx) + grid[y0 * gw + x1]! * tx;
  const bottom = grid[y1 * gw + x0]! * (1 - tx) + grid[y1 * gw + x1]! * tx;
  return top * (1 - ty) + bottom * ty;
}

export function cleanThumb(src: Raster, o: ThumbOptions): ThumbResult {
  const { width: w, height: h, data } = src;
  const cell = Math.max(1, Math.ceil(Math.max(w, h) / GRID));
  const gw = Math.ceil(w / cell), gh = Math.ceil(h / cell);
  const paper = [0, 1, 2].map((c) => paperGrid(src, c, cell, gw, gh));

  const out = new Uint8ClampedArray(w * h * 4);
  const rows = new Uint32Array(h);
  const cols = new Uint32Array(w);
  let inked = 0;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = (y * w + x) * 4;
    const n = [0, 1, 2].map((c) => {
      const p = Math.max(1, sample(paper[c]!, gw, gh, cell, x, y));
      // Levels: paper and its grain to white, the rest stretched to fill the range.
      return Math.min(1, data[i + c]! / p / WHITE);
    });
    const l = 0.299 * n[0]! + 0.587 * n[1]! + 0.114 * n[2]!;
    if (o.ink === 'black') n[0] = n[1] = n[2] = l;
    out[i] = Math.round(n[0]! * 255);
    out[i + 1] = Math.round(n[1]! * 255);
    out[i + 2] = Math.round(n[2]! * 255);
    out[i + 3] = 255;
    if (l < PRINT) { inked++; rows[y]!++; cols[x]!++; }
  }

  const full: Box = { x: 0, y: 0, w, h };
  // Specks of dust or grain are not the print: a row or column counts only with a real share of ink.
  const span = (counts: Uint32Array): [number, number] | null => {
    let most = 0;
    for (const c of counts) if (c > most) most = c;
    const floor = Math.max(3, most * 0.05);
    let a = -1, b = -1;
    counts.forEach((c, k) => { if (c >= floor) { if (a < 0) a = k; b = k; } });
    return a < 0 ? null : [a, b];
  };
  const ys = span(rows), xs = span(cols);
  if (!ys || !xs || inked < Math.max(20, w * h * 0.0005)) return { raster: { width: w, height: h, data: out }, box: full, inked: 0 };
  if (!o.crop) return { raster: { width: w, height: h, data: out }, box: full, inked };

  const pad = Math.round(Math.max(xs[1] - xs[0], ys[1] - ys[0]) * 0.06) + 2;
  const box: Box = { x: Math.max(0, xs[0] - pad), y: Math.max(0, ys[0] - pad), w: 0, h: 0 };
  box.w = Math.min(w, xs[1] + pad + 1) - box.x;
  box.h = Math.min(h, ys[1] + pad + 1) - box.y;
  const cropped = new Uint8ClampedArray(box.w * box.h * 4);
  for (let y = 0; y < box.h; y++) cropped.set(out.subarray(((box.y + y) * w + box.x) * 4, ((box.y + y) * w + box.x + box.w) * 4), y * box.w * 4);
  return { raster: { width: box.w, height: box.h, data: cropped }, box, inked };
}
