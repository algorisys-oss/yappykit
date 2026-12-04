/**
 * Wallpapers: a gradient from ./gradient painted at a screen's full size, with
 * optional film grain, saved as a PNG.
 *
 * Grain is not decoration only. A smooth gradient across 3840 pixels has more
 * pixels than 8-bit colour has steps, so it shows bands; a little noise breaks
 * the bands up. The grain is monochrome (the same shift in every channel) so
 * it reads as texture rather than as coloured speckle, and it is seeded, so
 * the same settings give the same file.
 */
import { paintGradient, type GradientSpec } from './gradient';
import { seededRandom } from './blob';

export const WALLPAPER_SIZES = [
  { value: 'fhd', label: 'Desktop, Full HD (1920 x 1080)', w: 1920, h: 1080 },
  { value: 'qhd', label: 'Desktop, QHD (2560 x 1440)', w: 2560, h: 1440 },
  { value: '4k', label: 'Desktop, 4K (3840 x 2160)', w: 3840, h: 2160 },
  { value: 'ultrawide', label: 'Ultrawide (3440 x 1440)', w: 3440, h: 1440 },
  { value: 'phone', label: 'Phone (1179 x 2556)', w: 1179, h: 2556 },
  { value: 'tablet', label: 'Tablet (2048 x 2732)', w: 2048, h: 2732 },
  { value: 'square', label: 'Square post (1080 x 1080)', w: 1080, h: 1080 },
  { value: 'og', label: 'Social card (1200 x 630)', w: 1200, h: 630 },
] as const;

export const MAX_SIDE = 8192;
export const MAX_PIXELS = 40_000_000;

/** Throws a sentence a person can act on when a canvas this size would fail or run out of memory. */
export function checkSize(w: number, h: number): void {
  if (!Number.isInteger(w) || !Number.isInteger(h)) throw new RangeError('Width and height must be whole numbers of pixels.');
  if (w < 16 || h < 16) throw new RangeError('Width and height must be at least 16 pixels.');
  if (w > MAX_SIDE || h > MAX_SIDE) throw new RangeError(`Each side can be up to ${MAX_SIDE.toLocaleString('en')} pixels.`);
  if (w * h > MAX_PIXELS) throw new RangeError('That is over 40 million pixels, more than a browser can paint reliably. Make it smaller.');
}

/** The largest size within `max` on its long side with the same shape. Never scales up. */
export function previewSize(w: number, h: number, max: number): { w: number; h: number } {
  const k = Math.min(1, max / Math.max(w, h));
  return { w: Math.round(w * k), h: Math.round(h * k) };
}

/** Monochrome noise added in place to RGBA pixels. `amount` 0 to 100 shifts each pixel by up to 40 levels. */
export function addGrain(px: Uint8ClampedArray, amount: number, seed: string): void {
  const amp = (Math.max(0, Math.min(100, amount)) / 100) * 40;
  if (amp === 0) return;
  const rand = seededRandom(seed);
  for (let i = 0; i < px.length; i += 4) {
    const d = Math.round((rand() * 2 - 1) * amp);
    px[i] = px[i]! + d;
    px[i + 1] = px[i + 1]! + d;
    px[i + 2] = px[i + 2]! + d;
  }
}

export interface WallpaperRequest {
  spec: GradientSpec;
  w: number;
  h: number;
  grain: number;
}

type Ctx = OffscreenCanvasRenderingContext2D | CanvasRenderingContext2D;

export const GRAIN_SEED = 'yappykit-grain';

/** Paint the wallpaper onto a canvas context the size of the request. Shared by the worker and the preview. */
export function paintWallpaper(ctx: Ctx, r: WallpaperRequest): void {
  paintGradient(ctx, r.spec, r.w, r.h);
  if (r.grain > 0) {
    const img = ctx.getImageData(0, 0, r.w, r.h);
    addGrain(img.data, r.grain, GRAIN_SEED);
    ctx.putImageData(img, 0, 0);
  }
}
