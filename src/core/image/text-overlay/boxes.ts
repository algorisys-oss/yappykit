import type { Box, Size } from '../geometry/plan';
import type { Op, Scene } from '../mockup/draw';
import { layoutCaption, MEME_FONT } from '../meme/caption';

/**
 * Text boxes laid on a picture. Each box is a point (as a share of the
 * picture, so it stays put when the preview is resized), a text size as a
 * share of the picture's height, and how to keep it legible. Placing a box
 * gives its drawing ops and its bounds, which the page uses to drag it.
 * Measuring is passed in, as in ../meme/caption, so the layout is exact
 * arithmetic a test can check.
 */

/** Fonts every system has or falls back from gracefully; no web font is fetched. */
export const FONTS = [
  { id: 'sans', label: 'Sans serif', stack: 'system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif' },
  { id: 'serif', label: 'Serif', stack: 'Georgia, "Times New Roman", Times, serif' },
  { id: 'heavy', label: 'Heavy poster', stack: MEME_FONT },
  { id: 'mono', label: 'Typewriter', stack: 'ui-monospace, SFMono-Regular, Menlo, Consolas, "Courier New", monospace' },
  { id: 'hand', label: 'Handwriting', stack: '"Segoe Print", "Bradley Hand", "Comic Sans MS", "Chalkboard SE", cursive' },
] as const;

export type FontId = (typeof FONTS)[number]['id'];
export type Effect = 'none' | 'outline' | 'shadow';

export interface TextBox {
  text: string;
  /** The centre, as a share of the picture's width and height. */
  x: number;
  y: number;
  /** Text size as a percentage of the picture's height. */
  size: number;
  colour: string;
  effect: Effect;
  font: FontId;
  bold: boolean;
  align: 'left' | 'center' | 'right';
}

export const newBox = (): TextBox => ({
  text: 'Your text',
  x: 0.5,
  y: 0.5,
  size: 8,
  colour: '#ffffff',
  effect: 'outline',
  font: 'sans',
  bold: true,
  align: 'center',
});

export type Measure = (text: string, size: number, font: string, weight: number) => number;

export interface Placed {
  ops: Op[];
  bounds: Box;
  size: number;
  lines: string[];
}

const LINE = 1.2;
/** Text wraps at this share of the picture's width, leaving the outline room. */
const WRAP = 0.9;

function luminance(hex: string): number | null {
  const m = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(hex.trim());
  if (!m) return null;
  const h = m[1]!.length === 3 ? [...m[1]!].map((c) => c + c).join('') : m[1]!;
  const [r, g, b] = [0, 2, 4].map((i) => {
    const c = parseInt(h.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
}

/** Black or white, whichever has the higher contrast ratio with the text colour. Black when unknown. */
export function contrastOf(colour: string): '#000000' | '#ffffff' {
  const l = luminance(colour);
  if (l === null) return '#000000';
  return (l + 0.05) / 0.05 >= 1.05 / (l + 0.05) ? '#000000' : '#ffffff';
}

const clamp = (v: number, lo: number, hi: number) => (hi < lo ? (lo + hi) / 2 : Math.min(hi, Math.max(lo, v)));

export function placeBox(box: TextBox, width: number, height: number, measure: Measure): Placed {
  const size = Math.max(6, Math.round((height * box.size) / 100));
  const lineH = Math.round(size * LINE);
  const stack = FONTS.find((f) => f.id === box.font)!.stack;
  const weight = box.bold ? 700 : 400;
  const m = (t: string, s: number) => measure(t, s, stack, weight);
  const { lines } = layoutCaption(box.text, width * WRAP, m, { max: size, min: size, maxLines: Infinity });
  const w = Math.max(0, ...lines.map((l) => m(l, size)));
  const h = lines.length * lineH;
  const cx = clamp(box.x * width, w / 2, width - w / 2);
  const cy = clamp(box.y * height, h / 2, height - h / 2);
  const left = Math.round(cx - w / 2);
  const top = Math.round(cy - h / 2);
  const bounds = { x: left, y: top, w: Math.round(w), h };
  const ink = contrastOf(box.colour);
  const x = box.align === 'left' ? left : box.align === 'right' ? left + bounds.w : left + bounds.w / 2;
  const ops: Op[] = lines.map((text, i) => ({
    op: 'text',
    text,
    x,
    y: top + i * lineH + Math.round((lineH - size) / 2),
    size,
    font: stack,
    weight,
    colour: box.colour,
    align: box.align,
    ...(box.effect === 'outline' ? { outline: { colour: ink, width: Math.max(1, Math.round(size / 10)) } } : {}),
    ...(box.effect === 'shadow'
      ? { shadow: { colour: ink === '#000000' ? 'rgba(0, 0, 0, 0.7)' : 'rgba(255, 255, 255, 0.7)', blur: Math.max(2, Math.round(size * 0.2)), y: Math.max(1, Math.round(size * 0.06)) } }
      : {}),
  }));
  return { ops, bounds, size, lines };
}

/** The last box drawn is on top, so it is the one a click picks. */
export function hitTest(bounds: readonly Box[], x: number, y: number): number {
  for (let i = bounds.length - 1; i >= 0; i--) {
    const b = bounds[i]!;
    if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) return i;
  }
  return -1;
}

/** A dragged centre in pixels as shares of the picture, kept where the whole box still shows. */
export function clampCentre(x: number, y: number, w: number, h: number, width: number, height: number): { x: number; y: number } {
  return { x: clamp(x, w / 2, width - w / 2) / width, y: clamp(y, h / 2, height - h / 2) / height };
}

export function textScene(img: Size, boxes: readonly TextBox[], measure: Measure): Scene {
  const ops: Op[] = [{ op: 'image', image: 0, x: 0, y: 0, w: img.width, h: img.height }];
  for (const b of boxes) ops.push(...placeBox(b, img.width, img.height, measure).ops);
  return { width: img.width, height: img.height, ops };
}
