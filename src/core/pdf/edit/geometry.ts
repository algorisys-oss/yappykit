/**
 * Where a mark placed on a page preview lands in the PDF.
 *
 * Marks are stored as fractions of the page AS THE READER SEES IT, origin top
 * left, the same way core/redact/regions stores boxes on a photo: the preview is
 * whatever size the screen allowed, and a fraction survives that.
 *
 * Two things stand between what the reader sees and the file's own coordinates.
 * The crop box need not start at 0,0. And a page can carry /Rotate, so a page
 * shown in landscape may be a portrait page turned on its side, whose drawing
 * space still runs the old way. visualToUser gives the one matrix that undoes
 * both, so everything is drawn in "seen" coordinates (points, y up) and lands
 * the right way up on any page.
 */
import type { Point, Rect } from '@core/redact/regions';

export type { Point, Rect } from '@core/redact/regions';

export interface PageBox {
  /** The crop box, in the page's own space. */
  x: number;
  y: number;
  width: number;
  height: number;
  /** The page's /Rotate, in degrees clockwise. */
  rotate: number;
}

export type Rotation = 0 | 90 | 180 | 270;

export function normRotation(deg: number): Rotation {
  return ((((Math.round(deg / 90) * 90) % 360) + 360) % 360) as Rotation;
}

export function visualSize(box: PageBox): { width: number; height: number } {
  const r = normRotation(box.rotate);
  return r === 90 || r === 270 ? { width: box.height, height: box.width } : { width: box.width, height: box.height };
}

/** The PDF matrix [a b c d e f] from seen points (y up, origin bottom left) to the page's own space. */
export function visualToUser(box: PageBox): [number, number, number, number, number, number] {
  const { x, y, width: w, height: h } = box;
  switch (normRotation(box.rotate)) {
    case 90:
      return [0, 1, -1, 0, x + w, y];
    case 180:
      return [-1, 0, 0, -1, x + w, y + h];
    case 270:
      return [0, -1, 1, 0, x, y + h];
    default:
      return [1, 0, 0, 1, x, y];
  }
}

/** A fractional box as seen points: left, bottom, width, height. */
export function rectToPdf(r: Rect, width: number, height: number): Rect {
  return { x: r.x * width, y: (1 - r.y - r.h) * height, w: r.w * width, h: r.h * height };
}

export function pointToPdf(p: Point, width: number, height: number): Point {
  return { x: p.x * width, y: (1 - p.y) * height };
}

/** The smallest a mark can be made, as a share of the page side. */
export const MIN_SIDE = 0.005;

const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n));

/**
 * One arrow-key step: a move, or with `resize` a change of size. With an
 * `aspect` (height over width, in page fractions) a resize keeps the shape,
 * and Right or Down grows it while Left or Up shrinks it.
 */
export function nudge(r: Rect, key: string, resize: boolean, step: number, aspect?: number): Rect {
  const dx = key === 'ArrowRight' ? step : key === 'ArrowLeft' ? -step : 0;
  const dy = key === 'ArrowDown' ? step : key === 'ArrowUp' ? -step : 0;
  if (!resize) return { ...r, x: clamp(r.x + dx, 0, 1 - r.w), y: clamp(r.y + dy, 0, 1 - r.h) };
  if (aspect && aspect > 0) {
    const most = Math.min(1 - r.x, (1 - r.y) / aspect);
    const w = clamp(r.w + (dx || dy), MIN_SIDE, most);
    return { ...r, w, h: w * aspect };
  }
  return { ...r, w: clamp(r.w + dx, MIN_SIDE, 1 - r.x), h: clamp(r.h + dy, MIN_SIDE, 1 - r.y) };
}

/** What the numeric fields show: points from the top left of the page as seen. */
export interface Fields {
  left: number;
  top: number;
  width: number;
  height: number;
}

const round = (n: number) => Math.round(n * 10) / 10;

export function toFields(r: Rect, width: number, height: number): Fields {
  return { left: round(r.x * width), top: round(r.y * height), width: round(r.w * width), height: round(r.h * height) };
}

export function fromFields(f: Fields, width: number, height: number): Rect {
  const x = clamp(f.left / width, 0, 1 - MIN_SIDE);
  const y = clamp(f.top / height, 0, 1 - MIN_SIDE);
  return { x, y, w: clamp(f.width / width, MIN_SIDE, 1 - x), h: clamp(f.height / height, MIN_SIDE, 1 - y) };
}
