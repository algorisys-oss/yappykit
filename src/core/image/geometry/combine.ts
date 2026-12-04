import type { Box, CanvasPlan, Size } from './plan';

/**
 * Pictures in a row (matched by height) or a column (matched by width).
 *
 * They are matched to the smallest, so nothing is enlarged and blurred. The
 * whole layout is then scaled down if it would pass what a browser can draw
 * in one canvas, and the caller is told the scale so it can say so.
 */

export type Direction = 'row' | 'column';

export interface CombineOptions {
  direction: Direction;
  gap: number;
}

export interface CombineLayout {
  width: number;
  height: number;
  boxes: Box[];
  /** 1, or how much the whole layout was shrunk to fit the cap. */
  scale: number;
}

export const MAX_COMBINED_SIDE = 16_000;
export const MAX_COMBINED_PIXELS = 40_000_000;

function lay(sizes: readonly Size[], direction: Direction, cross: number, gap: number): CombineLayout {
  const boxes: Box[] = [];
  let at = 0;
  for (const s of sizes) {
    const along = direction === 'row' ? Math.max(1, Math.round((s.width * cross) / s.height)) : Math.max(1, Math.round((s.height * cross) / s.width));
    boxes.push(direction === 'row' ? { x: at, y: 0, w: along, h: cross } : { x: 0, y: at, w: cross, h: along });
    at += along + gap;
  }
  const length = at - gap;
  return direction === 'row'
    ? { width: length, height: cross, boxes, scale: 1 }
    : { width: cross, height: length, boxes, scale: 1 };
}

const fits = (l: CombineLayout) =>
  l.width <= MAX_COMBINED_SIDE && l.height <= MAX_COMBINED_SIDE && l.width * l.height <= MAX_COMBINED_PIXELS;

export function combineLayout(sizes: readonly Size[], o: CombineOptions): CombineLayout {
  if (sizes.length < 2) throw new Error('Add at least two pictures to combine.');
  const gap = Math.max(0, Math.round(o.gap));
  const cross = Math.min(...sizes.map((s) => (o.direction === 'row' ? s.height : s.width)));
  const full = lay(sizes, o.direction, cross, gap);
  if (fits(full)) return full;
  const s = Math.min(
    MAX_COMBINED_SIDE / full.width,
    MAX_COMBINED_SIDE / full.height,
    Math.sqrt(MAX_COMBINED_PIXELS / (full.width * full.height)),
  );
  // Rounding each picture can push the total a pixel over, so step down until it fits.
  let c = Math.floor(cross * s);
  let l = lay(sizes, o.direction, c, Math.round(gap * s));
  while (!fits(l) && c > 1) l = lay(sizes, o.direction, --c, Math.round(gap * s));
  return { ...l, scale: c / cross };
}

export function combinePlan(sizes: readonly Size[], o: CombineOptions, background: string): CanvasPlan {
  const l = combineLayout(sizes, o);
  return { width: l.width, height: l.height, background, layers: l.boxes.map((dest, image) => ({ image, dest })) };
}
