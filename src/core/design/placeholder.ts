/**
 * Placeholder images: a flat colour with a label, by default its own size,
 * at any width and height, as SVG or painted to PNG, JPEG or WebP.
 *
 * The SVG and the canvas paint use the same font size and centring, so the
 * preview (the SVG) shows what the raster download will look like.
 */
import { escapeHtml } from '../css/escape';

export interface PlaceholderSpec {
  w: number;
  h: number;
  background: string;
  color: string;
  /** The label; empty means "W × H". */
  text: string;
}

export const PLACEHOLDER_FORMATS = [
  { value: 'image/png', label: 'PNG', ext: 'png' },
  { value: 'image/jpeg', label: 'JPEG', ext: 'jpg' },
  { value: 'image/webp', label: 'WebP', ext: 'webp' },
  { value: 'image/svg+xml', label: 'SVG', ext: 'svg' },
] as const;

export type PlaceholderFormat = (typeof PLACEHOLDER_FORMATS)[number]['value'];

export const PLACEHOLDER_PRESETS = [
  { label: 'Thumbnail, 150 × 150', w: 150, h: 150 },
  { label: 'Avatar, 400 × 400', w: 400, h: 400 },
  { label: 'Small photo, 640 × 480', w: 640, h: 480 },
  { label: 'Blog image, 800 × 450', w: 800, h: 450 },
  { label: 'HD video, 1280 × 720', w: 1280, h: 720 },
  { label: 'Full HD, 1920 × 1080', w: 1920, h: 1080 },
  { label: 'Social card, 1200 × 630', w: 1200, h: 630 },
  { label: 'Square post, 1080 × 1080', w: 1080, h: 1080 },
  { label: 'Story, 1080 × 1920', w: 1080, h: 1920 },
  { label: 'Medium rectangle ad, 300 × 250', w: 300, h: 250 },
  { label: 'Leaderboard ad, 728 × 90', w: 728, h: 90 },
] as const;

export const MAX_SIDE = 8192;
export const MAX_PIXELS = 40_000_000;

/** Why this size cannot be made, or null. */
export function checkPlaceholderSize(w: number, h: number): string | null {
  if (!Number.isInteger(w) || !Number.isInteger(h)) return 'Width and height must be whole numbers of pixels.';
  if (w < 1 || h < 1) return 'Width and height must be at least 1 pixel.';
  if (w > MAX_SIDE || h > MAX_SIDE) return `Each side can be up to ${MAX_SIDE.toLocaleString('en')} pixels.`;
  if (w * h > MAX_PIXELS) return 'That is over 40 million pixels, more than a browser can paint reliably. Make it smaller.';
  return null;
}

export function placeholderLabel(spec: PlaceholderSpec): string {
  return spec.text.trim() || `${spec.w} × ${spec.h}`;
}

/**
 * The label's font size: up to 30% of the height, and small enough that the
 * label, at about 0.6 em a character, spans no more than 90% of the width.
 */
export function placeholderFontSize(w: number, h: number, label: string): number {
  const chars = Math.max(1, [...label].length);
  return Math.max(1, Math.floor(Math.min(h * 0.3, (w * 0.9) / (chars * 0.6))));
}

/** The font both the SVG and the canvas name. System fonts only: an SVG image cannot load a web font. */
export const PLACEHOLDER_FONT = 'system-ui, -apple-system, Segoe UI, Roboto, Arial, sans-serif';

export function placeholderSvg(spec: PlaceholderSpec): string {
  const label = placeholderLabel(spec);
  const size = placeholderFontSize(spec.w, spec.h, label);
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" width="${spec.w}" height="${spec.h}" viewBox="0 0 ${spec.w} ${spec.h}">` +
    `<rect width="100%" height="100%" fill="${escapeHtml(spec.background)}"/>` +
    `<text x="50%" y="50%" text-anchor="middle" dominant-baseline="central" font-family="${PLACEHOLDER_FONT}" font-size="${size}" fill="${escapeHtml(spec.color)}">${escapeHtml(label)}</text></svg>`
  );
}

export function placeholderName(w: number, h: number, ext: string): string {
  return `placeholder-${w}x${h}.${ext}`;
}

type Ctx = CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D;

/** Paint the raster version onto a canvas the size of the spec. Shared by the worker and the page fallback. */
export function paintPlaceholder(ctx: Ctx, spec: PlaceholderSpec): void {
  const label = placeholderLabel(spec);
  ctx.fillStyle = spec.background;
  ctx.fillRect(0, 0, spec.w, spec.h);
  ctx.fillStyle = spec.color;
  ctx.font = `${placeholderFontSize(spec.w, spec.h, label)}px ${PLACEHOLDER_FONT}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, spec.w / 2, spec.h / 2);
}

export interface PlaceholderRequest {
  spec: PlaceholderSpec;
  type: Exclude<PlaceholderFormat, 'image/svg+xml'>;
}
