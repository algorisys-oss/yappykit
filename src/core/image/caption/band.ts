import type { Size } from '../geometry/plan';
import type { Op, Scene } from '../mockup/draw';
import { layoutCaption } from '../meme/caption';
import { FONTS, type FontId } from '../text-overlay/boxes';

/**
 * A caption band added to a picture: above it, below it, or laid over its
 * bottom edge. The text size is a share of the picture's width, so a caption
 * reads the same on a phone photo and on a 64-pixel icon (with a floor so it
 * stays legible). The band grows a line at a time as the caption wraps; the
 * text never shrinks to squeeze in, because a long caption in small type is
 * the thing people scroll past.
 */

export type Place = 'below' | 'above' | 'overlay';

export const CAPTION_SIZES = [
  { id: 'small', label: 'Small', fraction: 1 / 36 },
  { id: 'medium', label: 'Medium', fraction: 1 / 24 },
  { id: 'large', label: 'Large', fraction: 1 / 16 },
] as const;
export type CaptionSize = (typeof CAPTION_SIZES)[number]['id'];

export interface CaptionOptions {
  place: Place;
  size: CaptionSize;
  /** Band and text colours, any CSS colour. */
  band: string;
  ink: string;
  font: FontId;
  align: 'left' | 'center';
}

export const CAPTION_DEFAULTS: CaptionOptions = { place: 'below', size: 'medium', band: '#ffffff', ink: '#111111', font: 'sans', align: 'center' };

/** An overlay band lets the picture show through a little, as a lower third does. */
export const OVERLAY_ALPHA = 0.65;
const MIN_SIZE = 12;

export interface CaptionScene extends Scene {
  size: number;
  lines: string[];
}

export function captionScene(img: Size, text: string, o: CaptionOptions, measure: (t: string, size: number) => number): CaptionScene {
  const { width: w, height: h } = img;
  const fraction = CAPTION_SIZES.find((s) => s.id === o.size)!.fraction;
  const size = Math.max(MIN_SIZE, Math.round(w * fraction));
  const pad = Math.round(size * 0.75);
  const lineH = Math.round(size * 1.3);
  const { lines } = layoutCaption(text, w - 2 * pad, measure, { max: size, min: size, maxLines: Infinity });
  if (lines.length === 0) return { width: w, height: h, size, lines, ops: [{ op: 'image', image: 0, x: 0, y: 0, w, h }] };
  const bandH = lines.length * lineH + 2 * pad;
  const height = o.place === 'overlay' ? h : h + bandH;
  const imageY = o.place === 'above' ? bandH : 0;
  const bandY = o.place === 'above' ? 0 : o.place === 'below' ? h : Math.max(0, h - bandH);
  const stack = FONTS.find((f) => f.id === o.font)!.stack;
  const ops: Op[] = [
    { op: 'image', image: 0, x: 0, y: imageY, w, h },
    { op: 'rect', x: 0, y: bandY, w, h: bandH, fill: o.band, ...(o.place === 'overlay' ? { alpha: OVERLAY_ALPHA } : {}) },
    ...lines.map((line, i): Op => ({
      op: 'text',
      text: line,
      x: o.align === 'left' ? pad : w / 2,
      y: bandY + pad + i * lineH + Math.round((lineH - size) / 2),
      size,
      font: stack,
      colour: o.ink,
      align: o.align,
    })),
  ];
  return { width: w, height, size, lines, ops };
}
