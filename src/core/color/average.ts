/**
 * The average colour of an image, and a four-colour placeholder made from its
 * quarters. Averages are weighted by opacity, so a logo on a transparent
 * background averages its ink, not the empty pixels around it.
 */
import { toHex, type Rgb } from './palette';

export interface PixelsLike {
  width: number;
  height: number;
  data: ArrayLike<number>;
}

function averageOf(img: PixelsLike, x0: number, y0: number, x1: number, y1: number): Rgb | null {
  let r = 0, g = 0, b = 0, a = 0;
  const { width: w, data: d } = img;
  for (let y = y0; y < y1; y++) {
    for (let x = x0; x < x1; x++) {
      const k = (y * w + x) * 4, al = d[k + 3]!;
      r += d[k]! * al; g += d[k + 1]! * al; b += d[k + 2]! * al; a += al;
    }
  }
  if (a === 0) return null;
  return { r: Math.round(r / a), g: Math.round(g / a), b: Math.round(b / a) };
}

export function averageColor(img: PixelsLike): Rgb | null {
  return averageOf(img, 0, 0, img.width, img.height);
}

/** Top-left, top-right, bottom-left, bottom-right; a see-through quarter takes the whole image's average. */
export function quadrantColors(img: PixelsLike): Rgb[] | null {
  const all = averageColor(img);
  if (!all) return null;
  const mx = Math.max(1, Math.round(img.width / 2)), my = Math.max(1, Math.round(img.height / 2));
  const { width: w, height: h } = img;
  return [
    averageOf(img, 0, 0, mx, my),
    averageOf(img, Math.min(mx, w - 1), 0, w, my),
    averageOf(img, 0, Math.min(my, h - 1), mx, h),
    averageOf(img, Math.min(mx, w - 1), Math.min(my, h - 1), w, h),
  ].map((c) => c ?? all);
}

/** CSS for a placeholder that shows while the image loads: the average, with a soft four-colour layer over it. */
export function placeholderCss(avg: Rgb, quads: Rgb[]): string {
  const [tl, tr, bl, br] = quads.map(toHex);
  const base = toHex(avg);
  return [
    `background-color: ${base};`,
    `background: linear-gradient(to right, ${tl}, ${tr}) top / 100% 50% no-repeat, linear-gradient(to right, ${bl}, ${br}) bottom / 100% 50% no-repeat, ${base};`,
  ].join('\n');
}
