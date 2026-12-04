/**
 * Comparing two images pixel by pixel.
 *
 * The jobs are a visual regression check and "did the compressor change
 * anything I can see". Both need an honest count, so a pixel counts once
 * however many of its channels moved, and alpha counts too: a PNG that lost its
 * transparency has changed even if every colour is the same.
 *
 * Two images of different sizes have no pixel-for-pixel answer. The caller
 * plans one first (planCompare): the shared top-left area, or the second image
 * scaled to the first. Pretending otherwise would mean silently cropping or
 * stretching, which is the kind of quiet guess a diff tool must not make.
 */

export interface Pixels {
  data: Uint8ClampedArray;
  width: number;
  height: number;
}

export interface DiffRequest {
  a: Pixels;
  b: Pixels;
  /** The largest per-channel change, 0 to 255, still treated as the same. */
  tolerance: number;
}

export interface DiffResult {
  differing: number;
  total: number;
  /** RGBA, same size: changed pixels in red, the rest as a faded grey of image A. */
  mask: Uint8ClampedArray;
  width: number;
  height: number;
}

/**
 * Past this the three RGBA buffers alone pass 190 MB, which a phone tab will
 * not survive. Larger images are compared at a reduced size, and the page says so.
 */
export const MAX_COMPARE_PIXELS = 16_000_000;

/** Red is the convention every diff tool uses for "changed"; this is image data, not page chrome. */
const HIGHLIGHT = [255, 0, 0, 255] as const;

export function diffPixels({ a, b, tolerance }: DiffRequest): DiffResult {
  if (a.width !== b.width || a.height !== b.height) {
    throw new Error('Both images must be the same size to compare pixel by pixel.');
  }
  const total = a.width * a.height;
  const mask = new Uint8ClampedArray(total * 4);
  const ad = a.data;
  const bd = b.data;
  let differing = 0;
  for (let p = 0, i = 0; p < total; p++, i += 4) {
    const changed =
      Math.abs(ad[i]! - bd[i]!) > tolerance ||
      Math.abs(ad[i + 1]! - bd[i + 1]!) > tolerance ||
      Math.abs(ad[i + 2]! - bd[i + 2]!) > tolerance ||
      Math.abs(ad[i + 3]! - bd[i + 3]!) > tolerance;
    if (changed) {
      differing++;
      mask[i] = HIGHLIGHT[0];
      mask[i + 1] = HIGHLIGHT[1];
      mask[i + 2] = HIGHLIGHT[2];
      mask[i + 3] = HIGHLIGHT[3];
    } else {
      // Faded to a quarter of its contrast, so the picture is still there to
      // place the red against, but never competes with it.
      const lum = 0.299 * ad[i]! + 0.587 * ad[i + 1]! + 0.114 * ad[i + 2]!;
      const alpha = ad[i + 3]! / 255;
      const g = 255 - ((255 - lum) * alpha) / 4;
      mask[i] = g;
      mask[i + 1] = g;
      mask[i + 2] = g;
      mask[i + 3] = 255;
    }
  }
  return { differing, total, mask, width: a.width, height: a.height };
}

export type SizeMode = 'overlap' | 'scale';

export interface ComparePlan {
  width: number;
  height: number;
  sameSize: boolean;
  /** True when image B is drawn stretched to A's size; false when both are drawn at 1:1 from the top left. */
  scaleB: boolean;
}

/** The area to compare, in pixels of the work canvases. */
export function planCompare(aw: number, ah: number, bw: number, bh: number, mode: SizeMode): ComparePlan {
  const sameSize = aw === bw && ah === bh;
  const scaleB = !sameSize && mode === 'scale';
  let width = scaleB ? aw : Math.min(aw, bw);
  let height = scaleB ? ah : Math.min(ah, bh);
  if (width * height > MAX_COMPARE_PIXELS) {
    const k = Math.sqrt(MAX_COMPARE_PIXELS / (width * height));
    width = Math.max(1, Math.floor(width * k));
    height = Math.max(1, Math.floor(height * k));
  }
  return { width, height, sameSize, scaleB };
}

const n = (x: number) => x.toLocaleString('en');

/** "1,204 pixels differ, 0.4% of 301,000." */
export function diffSummary(differing: number, total: number): string {
  if (differing === 0) return '0 pixels differ. The two images are identical at this size.';
  const pct = (differing / total) * 100;
  const share = pct < 0.1 ? 'under 0.1%' : `${pct.toFixed(1)}%`;
  return `${n(differing)} ${differing === 1 ? 'pixel differs' : 'pixels differ'}, ${share} of ${n(total)}.`;
}
