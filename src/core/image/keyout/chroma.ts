/**
 * Chroma key: clearing a green or blue screen.
 *
 * A screen is keyed by how much one channel stands above the other two, not
 * by distance from one exact colour, because a real screen is lit unevenly
 * and runs from bright to dark green across the frame while staying "more
 * green than anything else" everywhere. Skin, hair and clothes rarely have
 * green (or blue) well above both red and blue, which is why screens are those
 * colours in the first place.
 *
 * Spill is the screen's colour bouncing onto the subject: a green rim on hair
 * and shoulders. Suppression caps the screen channel at the larger of the
 * other two, which takes out a green cast and leaves a yellow (where red is as
 * strong as green) alone.
 */
import type { Raster } from '../pixels/raster';

export type Screen = 'green' | 'blue';
export type ChromaStrength = 'clean' | 'balanced' | 'more';

/** Lead of the screen channel over the others: below `lo` is kept whole, above `hi` is cleared. */
const BANDS: Record<ChromaStrength, { lo: number; hi: number }> = {
  clean: { lo: 40, hi: 90 },
  balanced: { lo: 25, hi: 70 },
  more: { lo: 12, hi: 50 },
};

/** Which screen the border shows, or null when it is neither clearly green nor clearly blue. */
export function detectScreen(r: Raster): Screen | null {
  const { width: w, height: h, data } = r;
  let red = 0;
  let green = 0;
  let blue = 0;
  let n = 0;
  const add = (x: number, y: number) => {
    const o = (y * w + x) * 4;
    red += data[o]!;
    green += data[o + 1]!;
    blue += data[o + 2]!;
    n++;
  };
  for (let x = 0; x < w; x++) {
    add(x, 0);
    add(x, h - 1);
  }
  for (let y = 1; y < h - 1; y++) {
    add(0, y);
    add(w - 1, y);
  }
  red /= n;
  green /= n;
  blue /= n;
  if (green > red + 30 && green > blue + 30) return 'green';
  if (blue > red + 30 && blue > green + 30) return 'blue';
  return null;
}

export interface ChromaOptions {
  screen: Screen;
  strength: ChromaStrength;
  spill: boolean;
}

export function chromaKey(src: Raster, o: ChromaOptions): Raster {
  const out = new Uint8ClampedArray(src.data);
  const { lo, hi } = BANDS[o.strength];
  // Channel offsets: the screen's own, and the two it is measured against.
  const [s, p, q] = o.screen === 'green' ? [1, 0, 2] : [2, 0, 1];
  for (let i = 0; i < out.length; i += 4) {
    const own = out[i + s]!;
    const other = Math.max(out[i + p]!, out[i + q]!);
    const lead = own - other;
    const keep = lead <= lo ? 1 : lead >= hi ? 0 : 1 - (lead - lo) / (hi - lo);
    if (keep === 0) {
      out[i + 3] = 0;
      continue;
    }
    if (keep < 1) out[i + 3] = Math.round(out[i + 3]! * keep);
    if (o.spill && own > other) out[i + s] = other;
  }
  return { width: src.width, height: src.height, data: out };
}
