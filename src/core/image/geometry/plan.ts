/**
 * The shared vocabulary of the image geometry tools: a picture is described
 * as a plan (canvas size, an optional clip, a fill, and layers to draw) before
 * anything is painted. Every tool's maths is then a pure function from sizes
 * to a plan, testable without a canvas, and one painter (./paint) draws any of
 * them, in a worker or on the page.
 */

/** A canvas transform in setTransform order: x' = a x + c y + e, y' = b x + d y + f. */
export type Matrix = readonly [number, number, number, number, number, number];

export interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface Layer {
  /** Index into the bitmaps sent with the plan. */
  image: number;
  /** The part of the source to draw; the whole source when absent. */
  src?: Box;
  dest: Box;
  matrix?: Matrix;
}

export type Clip = { kind: 'round'; radius: number } | { kind: 'circle' };

export interface CanvasPlan {
  width: number;
  height: number;
  /** Any CSS colour. Absent means transparent. */
  background?: string;
  clip?: Clip;
  layers: Layer[];
}

export interface Size {
  width: number;
  height: number;
}

export const IDENTITY: Matrix = [1, 0, 0, 1, 0, 0];

/**
 * The largest source side accepted, as in the resizer. Past it a phone browser
 * can run out of memory for the canvas, and the failure is a blank download
 * rather than an error, so the page says so up front instead.
 */
export const MAX_SIDE = 8000;
/** Desktop browsers stop at 16384 or 32767 a side; the lower one is the safe promise. */
export const MAX_OUTPUT_SIDE = 16_384;
export const MAX_OUTPUT_PIXELS = 64_000_000;

export function checkSource(width: number, height: number): string | null {
  return width > MAX_SIDE || height > MAX_SIDE
    ? `This picture is ${width} × ${height} pixels. These tools work up to ${MAX_SIDE} pixels a side, so make it smaller first with Image Resizer.`
    : null;
}

export function checkOutput(width: number, height: number): string | null {
  return width > MAX_OUTPUT_SIDE || height > MAX_OUTPUT_SIDE || width * height > MAX_OUTPUT_PIXELS
    ? `That result would be ${width} × ${height} pixels, larger than a browser can draw in one picture.`
    : null;
}

export type OutputType = 'image/jpeg' | 'image/png' | 'image/webp';

/**
 * Keep the visitor's format when it can hold the result. JPEG has no
 * transparency, so a result with clear areas becomes PNG. Formats a canvas
 * cannot write (HEIC, GIF, BMP, AVIF in most browsers) become JPEG for a
 * photo from a phone and PNG otherwise.
 */
export function outputType(inputMime: string, needsAlpha = false): OutputType {
  const t = inputMime.toLowerCase();
  if (t === 'image/png' || t === 'image/webp') return t;
  if (t === 'image/jpeg' || t === 'image/heic' || t === 'image/heif') return needsAlpha ? 'image/png' : 'image/jpeg';
  return 'image/png';
}

/** From the type the encoder really produced: Safari quietly writes PNG when asked for WebP. */
export function extFor(mime: string): 'jpg' | 'png' | 'webp' {
  return mime === 'image/jpeg' ? 'jpg' : mime === 'image/webp' ? 'webp' : 'png';
}

export function geometryName(name: string, tool: string, ext: string): string {
  const dot = name.lastIndexOf('.');
  const stem = (dot > 0 ? name.slice(0, dot) : name) || 'image';
  return `${stem}-${tool}.${ext}`;
}

export function applyMatrix(m: Matrix, x: number, y: number): { x: number; y: number } {
  return { x: m[0] * x + m[2] * y + m[4], y: m[1] * x + m[3] * y + m[5] };
}
