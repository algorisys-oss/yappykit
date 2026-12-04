/**
 * Fitting a size to an aspect ratio: the missing side, and the nearest sizes
 * where both sides are whole pixels. Simplifying and naming a ratio live in
 * ./resolution and ../maths/ratio.
 */
import { simplifyRatio } from '../maths/ratio';

type Side = 'width' | 'height';

export function solveAspect(parts: readonly number[], side: Side, value: number): { width: number; height: number; exact: boolean } {
  if (!(value > 0)) throw new Error(`The ${side} must be more than zero.`);
  const [w, h] = parts as [number, number];
  const width = side === 'width' ? value : (value * w) / h;
  const height = side === 'height' ? value : (value * h) / w;
  // Within a millionth counts as whole: 1080 × 16 / 9 is 1920 even if floats wobble.
  const whole = (n: number) => Math.abs(n - Math.round(n)) < 1e-6;
  return { width: whole(width) ? Math.round(width) : width, height: whole(height) ? Math.round(height) : height, exact: whole(width) && whole(height) };
}

/**
 * The whole-pixel sizes on either side of `value`. In lowest terms w:h, every
 * exact size is a multiple of w by the same multiple of h, so they come in
 * steps of w wide.
 */
export function nearestExact(parts: readonly number[], side: Side, value: number) {
  const [w, h] = simplifyRatio(parts.slice(0, 2)) as [number, number];
  const step = side === 'width' ? w : h;
  const lo = Math.max(1, Math.floor(value / step + 1e-9));
  const hi = Math.max(1, Math.ceil(value / step - 1e-9));
  return { below: { width: lo * w, height: lo * h }, above: { width: hi * w, height: hi * h } };
}

/** The ratios people are asked for, with what they are used for and a size that is exactly that ratio. */
export const COMMON_RATIOS: readonly { label: string; parts: readonly [number, number]; use: string; example: readonly [number, number] }[] = [
  { label: '1:1', parts: [1, 1], use: 'Square posts, profile pictures', example: [1080, 1080] },
  { label: '4:5', parts: [4, 5], use: 'Portrait feed posts', example: [1080, 1350] },
  { label: '9:16', parts: [9, 16], use: 'Stories, Reels, Shorts, TikTok', example: [1080, 1920] },
  { label: '16:9', parts: [16, 9], use: 'HD video, YouTube, slides', example: [1920, 1080] },
  { label: '4:3', parts: [4, 3], use: 'Older screens, iPad, many compact cameras', example: [1024, 768] },
  { label: '3:2', parts: [3, 2], use: 'DSLR and mirrorless photos, 6 x 4 prints', example: [6000, 4000] },
  { label: '16:10', parts: [16, 10], use: 'Many laptop screens', example: [1920, 1200] },
  { label: '1.91:1', parts: [1.91, 1], use: 'Link previews (Open Graph)', example: [1910, 1000] },
  { label: '21:9', parts: [21, 9], use: 'Ultrawide monitors, cinema', example: [2520, 1080] },
];
