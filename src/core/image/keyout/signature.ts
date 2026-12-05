/**
 * A signature on paper, photographed or scanned, as ink on a clear ground.
 *
 * One threshold for the whole picture fails on a phone photo: the paper near
 * the window is bright, the paper in the hand's shadow is grey, and grey
 * paper is darker than the faint end of a pen stroke on the bright side. So
 * each pixel is compared with the average brightness around it instead
 * (Bradley's adaptive threshold): ink is whatever is clearly darker than its
 * own neighbourhood. The average comes from an integral image, so the cost is
 * the same whatever the window size.
 *
 * The edge of a stroke gets partial alpha rather than a hard cut, so the
 * signature does not look jagged when placed on a document.
 */
import type { Raster } from '../pixels/raster';
import type { Box } from '../geometry/plan';

export type InkChoice = 'keep' | 'black' | 'blue';
export type Sensitivity = 'faint' | 'normal' | 'bold';

/** The ink colours written into the picture: plain black, and a ballpoint blue. */
export const INK = { black: [0, 0, 0], blue: [22, 52, 160] } as const;

/** How much darker than its surroundings a pixel must be to count as ink. */
const DARKER: Record<Sensitivity, number> = { faint: 0.08, normal: 0.15, bold: 0.25 };
/** The width of the soft edge, as a share of the local brightness. */
const SOFT = 0.1;

export interface SignatureOptions {
  ink: InkChoice;
  sensitivity: Sensitivity;
  /** Trim the result to the ink, with a small margin. */
  crop: boolean;
}

export interface SignatureResult {
  raster: Raster;
  /** The part of the source the result covers. */
  box: Box;
  /** Pixels counted as ink. 0 means nothing was found. */
  inked: number;
}

export function extractSignature(src: Raster, o: SignatureOptions): SignatureResult {
  const { width: w, height: h, data } = src;
  const lum = new Float32Array(w * h);
  for (let i = 0; i < w * h; i++) lum[i] = 0.299 * data[i * 4]! + 0.587 * data[i * 4 + 1]! + 0.114 * data[i * 4 + 2]!;

  const sums = new Float64Array((w + 1) * (h + 1));
  for (let y = 0; y < h; y++) {
    let row = 0;
    for (let x = 0; x < w; x++) {
      row += lum[y * w + x]!;
      sums[(y + 1) * (w + 1) + x + 1] = sums[y * (w + 1) + x + 1]! + row;
    }
  }
  const half = Math.max(7, Math.round(Math.min(w, h) / 16));
  const darker = DARKER[o.sensitivity];

  const out = new Uint8ClampedArray(w * h * 4);
  let inked = 0;
  let minX = w;
  let minY = h;
  let maxX = -1;
  let maxY = -1;
  for (let y = 0; y < h; y++) {
    const y0 = Math.max(0, y - half);
    const y1 = Math.min(h, y + half + 1);
    for (let x = 0; x < w; x++) {
      const x0 = Math.max(0, x - half);
      const x1 = Math.min(w, x + half + 1);
      const total = sums[y1 * (w + 1) + x1]! - sums[y0 * (w + 1) + x1]! - sums[y1 * (w + 1) + x0]! + sums[y0 * (w + 1) + x0]!;
      const mean = total / ((x1 - x0) * (y1 - y0));
      const i = y * w + x;
      const below = mean * (1 - darker) - lum[i]!;
      if (below <= 0) continue;
      const a = Math.min(1, below / Math.max(1, mean * SOFT));
      const o4 = i * 4;
      const colour = o.ink === 'keep' ? [data[o4]!, data[o4 + 1]!, data[o4 + 2]!] : INK[o.ink];
      out[o4] = colour[0]!;
      out[o4 + 1] = colour[1]!;
      out[o4 + 2] = colour[2]!;
      out[o4 + 3] = Math.round(a * data[o4 + 3]!);
      if (out[o4 + 3]! >= 128) {
        inked++;
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }

  const full: Box = { x: 0, y: 0, w, h };
  if (!o.crop || inked === 0) return { raster: { width: w, height: h, data: out }, box: full, inked };

  const pad = Math.max(4, Math.round(0.02 * Math.max(maxX - minX + 1, maxY - minY + 1)));
  const box: Box = {
    x: Math.max(0, minX - pad),
    y: Math.max(0, minY - pad),
    w: 0,
    h: 0,
  };
  box.w = Math.min(w, maxX + pad + 1) - box.x;
  box.h = Math.min(h, maxY + pad + 1) - box.y;
  const cropped = new Uint8ClampedArray(box.w * box.h * 4);
  for (let y = 0; y < box.h; y++) {
    const from = ((box.y + y) * w + box.x) * 4;
    cropped.set(out.subarray(from, from + box.w * 4), y * box.w * 4);
  }
  return { raster: { width: box.w, height: box.h, data: cropped }, box, inked };
}
