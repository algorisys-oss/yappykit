/**
 * The decisions an image-effect page makes before touching a pixel: whether
 * the image is small enough to work on, how big its preview is, and what the
 * download is called and encoded as.
 */
import { outputName } from '../convert';

/** Wider than this and some browsers refuse to make the canvas at all. */
export const MAX_SIDE = 10_000;

/**
 * The blur needs three float planes beside the pixels, so 24 megapixels is
 * already about 400 MB at the peak. That covers a 24 MP camera; past it, a
 * phone tab is likely to be killed for memory, which looks like a crash.
 */
export const MAX_PIXELS = 24_000_000;

/** The preview's long side: big enough to judge the look, small enough to redo on every click. */
export const PREVIEW_SIDE = 800;

export type EffectOutput = 'image/jpeg' | 'image/png' | 'image/webp';

/**
 * JPEG, PNG and WebP go back out as they came. Anything else (HEIC, GIF,
 * AVIF, BMP) becomes PNG: browsers cannot reliably write those, and PNG loses
 * nothing and keeps transparency.
 */
export function outputFormatFor(inputType: string): EffectOutput {
  return inputType === 'image/jpeg' || inputType === 'image/webp' ? inputType : 'image/png';
}

/** `holiday.jpg` with the effect `sepia` becomes `holiday-sepia.jpg`. */
export function effectFileName(source: string, suffix: string, format: EffectOutput): string {
  const named = outputName(source, format);
  const dot = named.lastIndexOf('.');
  return `${named.slice(0, dot)}-${suffix}${named.slice(dot)}`;
}

export function previewSize(width: number, height: number): { width: number; height: number; scale: number } {
  const scale = Math.min(1, PREVIEW_SIDE / Math.max(width, height));
  return {
    width: Math.max(1, Math.round(width * scale)),
    height: Math.max(1, Math.round(height * scale)),
    scale,
  };
}

const n = (v: number) => v.toLocaleString('en');

/** Null when the image can be worked on, else the reason it cannot, in plain words. */
export function checkSize(width: number, height: number): string | null {
  if (Math.max(width, height) > MAX_SIDE) {
    return `This image is ${n(width)} × ${n(height)} pixels. The longest side this tool takes is ${n(MAX_SIDE)} pixels.`;
  }
  if (width * height > MAX_PIXELS) {
    const mp = Math.round((width * height) / 100_000) / 10;
    return `This image is ${n(width)} × ${n(height)}, which is ${mp} megapixels. The most this tool can work on in a browser tab is ${MAX_PIXELS / 1_000_000} megapixels.`;
  }
  return null;
}
