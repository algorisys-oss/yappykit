/**
 * Is this page blank? Measured on a small rendering of it, as a fraction of
 * the page covered in ink.
 *
 * "No marks at all" is the wrong test for the pages people actually want gone.
 * A scanned blank sheet is grey rather than white, carries dust specks, has a
 * shadow along the edge where the lid did not sit flat, and often shows the
 * print on its other side faintly through the paper. So:
 *
 *   - Ink is measured against the paper, not against white: a pixel is ink when
 *     it is darker than INK_RATIO of the page's own paper level. Show-through is
 *     a faint grey and stays under that.
 *   - A dark pixel with no dark neighbour is a speck, not ink. Strokes of text
 *     are at least two pixels wide even at this size.
 *   - A band EDGE_MARGIN wide round the sheet is not measured, which is where
 *     scanner shadows and punched holes sit.
 *
 * A page is blank when less than BLANK_COVERAGE of what is left is ink. A page
 * of three short lines of text measures about 0.5% at the scan size the tool
 * uses, five times the threshold. A page that carries only a page number may
 * come in under it, which is why the tool shows what it found before removing
 * anything.
 */

/** 0.1% of the page. */
export const BLANK_COVERAGE = 0.001;
export const EDGE_MARGIN = 0.04;
export const INK_RATIO = 0.75;
/** Paper darker than this is not paper: the page is a dark picture, and so not blank. */
export const DARK_PAPER = 128;
/** The long edge of the rendering measured: about 34 DPI on A4, and a few milliseconds a page. */
export const SCAN_PX = 400;

export interface InkMeasure {
  /** Fraction of the measured area that is ink, 0 to 1. */
  coverage: number;
  /** The page's paper level, 0 (black) to 255 (white). */
  paper: number;
}

/** `rgba` is canvas ImageData, painted on white so transparency reads as paper. */
export function measureInk(rgba: Uint8ClampedArray, width: number, height: number): InkMeasure {
  const mx = Math.floor(width * EDGE_MARGIN);
  const my = Math.floor(height * EDGE_MARGIN);
  const w = width - 2 * mx;
  const h = height - 2 * my;
  if (w <= 2 || h <= 2) return { coverage: 0, paper: 255 };

  const lum = new Uint8Array(w * h);
  const histogram = new Uint32Array(256);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const i = ((y + my) * width + (x + mx)) * 4;
      const v = (rgba[i]! * 299 + rgba[i + 1]! * 587 + rgba[i + 2]! * 114) / 1000;
      const l = Math.round(v);
      lum[y * w + x] = l;
      histogram[l]!++;
    }

  // The 90th percentile, not the brightest pixel, so one white fleck on a grey
  // scan does not set the paper level.
  let paper = 255;
  for (let v = 0, seen = 0; v < 256; v++) {
    seen += histogram[v]!;
    if (seen >= w * h * 0.9) {
      paper = v;
      break;
    }
  }

  const limit = paper * INK_RATIO;
  const ink = (x: number, y: number) => x >= 0 && y >= 0 && x < w && y < h && lum[y * w + x]! < limit;
  let count = 0;
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      if (!ink(x, y)) continue;
      if (ink(x - 1, y - 1) || ink(x, y - 1) || ink(x + 1, y - 1) || ink(x - 1, y) ||
          ink(x + 1, y) || ink(x - 1, y + 1) || ink(x, y + 1) || ink(x + 1, y + 1)) count++;
    }
  return { coverage: count / (w * h), paper };
}

export function isBlank(m: InkMeasure): boolean {
  return m.paper >= DARK_PAPER && m.coverage < BLANK_COVERAGE;
}
