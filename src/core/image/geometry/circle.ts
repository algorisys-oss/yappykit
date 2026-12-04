import type { Box, CanvasPlan } from './plan';

/**
 * A round profile picture: a square taken from the photo, drawn into a circle.
 *
 * The view is where the circle's centre is (as fractions of the photo, so it
 * survives the preview being drawn at any size) and how far it is zoomed in.
 * At zoom 1 the circle spans the photo's short side; zoom 2 halves it. The
 * square is always kept inside the photo, because a circle hanging off the
 * edge would bring transparent pixels into the face.
 */

export interface CircleView {
  cx: number;
  cy: number;
  zoom: number;
}

export const MIN_ZOOM = 1;
export const MAX_ZOOM = 8;

const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n));

export function circleSource(width: number, height: number, view: CircleView): Box {
  const zoom = clamp(view.zoom, MIN_ZOOM, MAX_ZOOM);
  const side = Math.max(1, Math.round(Math.min(width, height) / zoom));
  const x = clamp(Math.round(view.cx * width - side / 2), 0, width - side);
  const y = clamp(Math.round(view.cy * height - side / 2), 0, height - side);
  return { x, y, w: side, h: side };
}

/** The view moved to where its square really sits, so dragging past an edge does not pile up. */
export function clampView(width: number, height: number, view: CircleView): CircleView {
  const zoom = clamp(view.zoom, MIN_ZOOM, MAX_ZOOM);
  const box = circleSource(width, height, { ...view, zoom });
  return { cx: (box.x + box.w / 2) / width, cy: (box.y + box.h / 2) / height, zoom };
}

export function nudgeView(width: number, height: number, view: CircleView, dx: number, dy: number): CircleView {
  return clampView(width, height, { ...view, cx: view.cx + dx / width, cy: view.cy + dy / height });
}

/** `null` is full size: one output pixel for each source pixel in the square. */
export function outputSide(sourceSide: number, chosen: number | null): number {
  return chosen ?? sourceSide;
}

export function circlePlan(width: number, height: number, view: CircleView, chosen: number | null): CanvasPlan {
  const src = circleSource(width, height, view);
  const side = outputSide(src.w, chosen);
  return {
    width: side,
    height: side,
    clip: { kind: 'circle' },
    layers: [{ image: 0, src, dest: { x: 0, y: 0, w: side, h: side } }],
  };
}
