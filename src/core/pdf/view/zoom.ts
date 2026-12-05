/**
 * Zoom for the PDF viewers, kept away from pdf.js so it can be tested.
 *
 * Zoom 1 is "actual size" the way every desktop viewer means it: an inch of
 * paper is 96 CSS pixels, so a PDF point (1/72 inch) is 4/3 of a CSS pixel.
 *
 * Both ends are capped. Below 25% a page is a smudge, and above 400% the
 * canvas for one page passes what a phone will allocate. The canvas itself is
 * capped separately (deviceScale), because zoom times the screen's pixel ratio
 * can still ask for more pixels than the browser will give: past its limit a
 * canvas does not throw, it just comes out blank.
 */

export const CSS_PER_PT = 96 / 72;
export const MIN_ZOOM = 0.25;
export const MAX_ZOOM = 4;

/** Longest side of one page's canvas, in device pixels. */
export const MAX_CANVAS_SIDE = 4096;
/** Safari's canvas area limit; the other browsers allow more. */
export const MAX_CANVAS_AREA = 16_777_216;

const STEPS = [0.25, 0.5, 0.75, 1, 1.25, 1.5, 2, 3, 4];

export function clampZoom(z: number): number {
  if (!Number.isFinite(z)) return 1;
  return Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, z));
}

/** The zoom at which a page `widthPt` wide fills `availableCss` pixels. */
export function fitWidth(widthPt: number, availableCss: number): number {
  return clampZoom(availableCss / (widthPt * CSS_PER_PT));
}

/** The zoom at which the whole page fits inside the box. */
export function fitPage(widthPt: number, heightPt: number, availableW: number, availableH: number): number {
  return clampZoom(Math.min(availableW / (widthPt * CSS_PER_PT), availableH / (heightPt * CSS_PER_PT)));
}

/** The next step up or down the ladder from wherever the zoom is now. */
export function stepZoom(z: number, dir: 1 | -1): number {
  const eps = 1e-9;
  if (dir > 0) return STEPS.find((s) => s > z + eps) ?? MAX_ZOOM;
  return [...STEPS].reverse().find((s) => s < z - eps) ?? MIN_ZOOM;
}

export function zoomLabel(z: number): string {
  return `${Math.round(z * 100)}%`;
}

/**
 * Device pixels per PDF point for a page's canvas: the CSS scale times the
 * screen's pixel ratio, reduced until the canvas is inside both caps. A capped
 * page is drawn slightly soft at extreme zoom, which beats drawn blank.
 */
export function deviceScale(cssScale: number, dpr: number, widthPt: number, heightPt: number): number {
  let s = cssScale * dpr;
  const side = Math.max(widthPt, heightPt) * s;
  if (side > MAX_CANVAS_SIDE) s *= MAX_CANVAS_SIDE / side;
  const area = widthPt * s * heightPt * s;
  if (area > MAX_CANVAS_AREA) s *= Math.sqrt(MAX_CANVAS_AREA / area);
  return s;
}

/** A typed page number, or null when it is not a page of this document. */
export function parsePage(text: string, count: number): number | null {
  const t = text.trim();
  if (!/^\d+$/.test(t)) return null;
  const n = Number(t);
  return n >= 1 && n <= count ? n : null;
}
