import type { CanvasPlan } from './plan';

/**
 * A border, then padding out to a shape, never a crop.
 *
 * The usual job is "fit the whole photo in a square post": Instagram crops a
 * landscape photo to 1:1 or 4:5, and the way to keep all of it is to add
 * coloured bands on the short sides. The border goes on first, evenly, and the
 * bands make up the difference after, so a framed photo still reads as framed.
 */

export interface FrameOptions {
  /** Pixels on every side. */
  border: number;
  /** Width to height, or null to keep the photo's shape. */
  ratio: readonly [number, number] | null;
  colour: string;
}

export const BORDER_PRESETS = [
  { id: 'none', label: 'None', fraction: 0 },
  { id: 'thin', label: 'Thin', fraction: 0.02 },
  { id: 'medium', label: 'Medium', fraction: 0.05 },
  { id: 'thick', label: 'Thick', fraction: 0.1 },
] as const;

export const SHAPES = [
  { id: 'keep', label: 'Keep its shape', ratio: null },
  { id: '1:1', label: 'Square post (1:1)', ratio: [1, 1] },
  { id: '4:5', label: 'Portrait post (4:5)', ratio: [4, 5] },
  { id: '9:16', label: 'Story (9:16)', ratio: [9, 16] },
  { id: '16:9', label: 'Widescreen (16:9)', ratio: [16, 9] },
] as const;

export type ShapeId = (typeof SHAPES)[number]['id'];

/** A share of the long side, so a "thin" border looks thin on any photo. */
export function borderPx(width: number, height: number, fraction: number): number {
  return Math.round(Math.max(width, height) * fraction);
}

const EPS = 1e-9;

export function framePlan(width: number, height: number, o: FrameOptions): CanvasPlan {
  const b = Math.max(0, Math.round(o.border));
  let w = width + 2 * b;
  let h = height + 2 * b;
  if (o.ratio) {
    const [rw, rh] = o.ratio;
    // Grow the short way only: the result is never smaller than the framed photo.
    if (w * rh > h * rw) h = Math.ceil((w * rh) / rw - EPS);
    else w = Math.ceil((h * rw) / rh - EPS);
  }
  return {
    width: w,
    height: h,
    background: o.colour,
    layers: [{ image: 0, dest: { x: Math.round((w - width) / 2), y: Math.round((h - height) / 2), w: width, h: height } }],
  };
}
