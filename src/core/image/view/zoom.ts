/**
 * The arithmetic of looking at an image: fit, zoom steps, panning and which
 * pixel is under the pointer.
 *
 * Kept apart from the page because the readout is only worth having if it is
 * exact. At 400% one image pixel covers sixteen screen pixels, and an
 * off-by-one in the mapping reports the colour of the neighbour, which is
 * precisely the wrong answer when someone is checking an edge.
 */

export interface Pan {
  x: number;
  y: number;
}

/** The scale that fits the whole image in the box. Never above 1: a small icon is shown at its real size. */
export function fitScale(imgW: number, imgH: number, boxW: number, boxH: number): number {
  return Math.min(1, boxW / imgW, boxH / imgH);
}

/** Round numbers people recognise, from a thumbnail to a pixel grid. */
export const ZOOM_STEPS = [0.05, 0.1, 0.25, 0.5, 0.75, 1, 1.5, 2, 3, 4, 6, 8, 12, 16, 24, 32] as const;

// A tiny epsilon so 0.75 times something that came back as 0.7500000001 still counts as 0.75.
const EPS = 1e-6;

export function zoomIn(scale: number): number {
  return ZOOM_STEPS.find((s) => s > scale + EPS) ?? ZOOM_STEPS[ZOOM_STEPS.length - 1]!;
}

export function zoomOut(scale: number): number {
  return [...ZOOM_STEPS].reverse().find((s) => s < scale - EPS) ?? ZOOM_STEPS[0];
}

/**
 * Where the image's top-left corner may sit in the view.
 *
 * Content smaller than the view is centred on that axis; larger content may
 * move only as far as its own edge, so there is never empty space beside a
 * picture you are scrolled to the end of.
 */
export function clampPan(pan: Pan, contentW: number, contentH: number, viewW: number, viewH: number): Pan {
  const axis = (v: number, content: number, view: number) =>
    content <= view ? Math.round((view - content) / 2) : Math.min(0, Math.max(view - content, v));
  return { x: axis(pan.x, contentW, viewW), y: axis(pan.y, contentH, viewH) };
}

/** The image pixel under a point in the view, or null when the point is off the image. */
export function pixelAt(viewX: number, viewY: number, pan: Pan, scale: number, imgW: number, imgH: number): Pan | null {
  const x = Math.floor((viewX - pan.x) / scale);
  const y = Math.floor((viewY - pan.y) / scale);
  if (x < 0 || y < 0 || x >= imgW || y >= imgH) return null;
  return { x, y };
}

export function zoomLabel(scale: number): string {
  return `${Math.round(scale * 100)}%`;
}

export function fileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} bytes`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(2)} MB`;
}
