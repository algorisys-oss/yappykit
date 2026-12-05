/**
 * Page captures: a whole page or a dragged region, as a PNG of a chosen sharpness.
 *
 * The choice is what the picture is for. "Screen" draws an inch of paper as 96
 * pixels, which is how big the page looks on an ordinary display. "Slide (2x)"
 * doubles that, so a capture pasted into a slide deck stays sharp on a high
 * density screen or a projector. "Print (300 DPI)" is the usual print floor.
 *
 * Rectangles are in PDF points in the page's viewport space: top-left origin,
 * with the page's own rotation already applied, which is how the visitor sees
 * it and how pdf.js takes an offset to render.
 */
import { dpiToScale } from '../plan';

export type CapturePresetId = 'screen' | 'slide' | 'print';

export const CAPTURE_PRESETS: ReadonlyArray<{ id: CapturePresetId; label: string; dpi: number }> = [
  { id: 'screen', label: 'Screen', dpi: 96 },
  { id: 'slide', label: 'Slide (2x)', dpi: 192 },
  { id: 'print', label: 'Print (300 DPI)', dpi: 300 },
];

/**
 * Both caps are Safari's: it refuses a canvas over 16,777,216 pixels and,
 * instead of failing, hands back a blank one. 8192 on a side keeps a long thin
 * region from passing the same limit by a different route.
 */
export const MAX_CAPTURE_SIDE = 8192;
export const MAX_CAPTURE_AREA = 16_777_216;

/** A drag smaller than this, in points on either side, was a click. */
const MIN_REGION_PT = 4;

export interface Rect {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface CaptureSize {
  width: number;
  height: number;
  /** Pixels per point actually used, after any capping. */
  scale: number;
  clamped: boolean;
}

export function captureSize(rect: Rect, dpi: number): CaptureSize {
  let scale = dpiToScale(dpi);
  let clamped = false;
  const side = Math.max(rect.width, rect.height) * scale;
  if (side > MAX_CAPTURE_SIDE) {
    scale *= MAX_CAPTURE_SIDE / side;
    clamped = true;
  }
  const area = rect.width * scale * rect.height * scale;
  if (area > MAX_CAPTURE_AREA) {
    scale *= Math.sqrt(MAX_CAPTURE_AREA / area);
    clamped = true;
  }
  // Rounding can push a capped size one pixel over; floor it when capped.
  const px = clamped ? Math.floor : Math.round;
  return {
    width: Math.max(1, px(rect.width * scale)),
    height: Math.max(1, px(rect.height * scale)),
    scale,
    clamped,
  };
}

const r2 = (n: number) => Math.round(n * 100) / 100;

/** The drag from one corner to the other, clipped to the page; null for a click. */
export function normalizeRect(x0: number, y0: number, x1: number, y1: number, page: { width: number; height: number }): Rect | null {
  const clip = (v: number, max: number) => Math.min(max, Math.max(0, v));
  const left = clip(Math.min(x0, x1), page.width);
  const right = clip(Math.max(x0, x1), page.width);
  const top = clip(Math.min(y0, y1), page.height);
  const bottom = clip(Math.max(y0, y1), page.height);
  if (right - left < MIN_REGION_PT || bottom - top < MIN_REGION_PT) return null;
  return { x: r2(left), y: r2(top), width: r2(right - left), height: r2(bottom - top) };
}

/** `report.pdf` page 3 becomes `report-p3.png`, or `report-p3-region.png`. */
export function captureName(source: string, page: number, region: boolean): string {
  return `${source.replace(/\.pdf$/i, '')}-p${page}${region ? '-region' : ''}.png`;
}
