/**
 * Preparing a signature picture: a photo of ink on paper becomes ink on
 * nothing, cropped to the ink.
 *
 * The white-background removal is a plain threshold, on purpose. A pixel is
 * paper when its darkest channel is still light, so blue or black ink and a
 * coloured stamp survive while white and off-white paper go. It does not try
 * to recover a shadowed or grey photo; the page says to use a flat, well-lit
 * picture, and shows the result before it is placed.
 */

/** A channel value above which, in all three channels, a pixel counts as paper. */
export const WHITE_THRESHOLD = 225;

/** Clear paper pixels in place; returns how many were cleared. */
export function removeWhite(data: Uint8ClampedArray, threshold: number): number {
  let cleared = 0;
  for (let i = 0; i < data.length; i += 4) {
    if (data[i + 3] !== 0 && Math.min(data[i]!, data[i + 1]!, data[i + 2]!) >= threshold) {
      data[i + 3] = 0;
      cleared++;
    }
  }
  return cleared;
}

/** The smallest pixel box holding every pixel that is not fully transparent, or null if none is. */
export function inkBounds(data: Uint8ClampedArray, width: number, height: number): { x: number; y: number; w: number; h: number } | null {
  let x1 = width;
  let y1 = height;
  let x2 = -1;
  let y2 = -1;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (data[(y * width + x) * 4 + 3]! > 0) {
        if (x < x1) x1 = x;
        if (x > x2) x2 = x;
        if (y < y1) y1 = y;
        if (y > y2) y2 = y;
      }
    }
  }
  return x2 < 0 ? null : { x: x1, y: y1, w: x2 - x1 + 1, h: y2 - y1 + 1 };
}

/** "5 December 2026": the month in words reads the same in every country. */
export function signDate(d: Date): string {
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
}
