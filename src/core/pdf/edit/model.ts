/**
 * The marks the PDF editing tools place on pages, and their undo history.
 *
 * Every mark has a box in fractions of the page as seen (./geometry), so all of
 * them move and resize the same way: by dragging, by arrow keys, or by typing
 * points. A line keeps which corner of its box it starts from, so an arrow
 * still points the way it was dragged after its box is moved or stretched. Ink
 * keeps its strokes relative to its box, so it stretches with it.
 */
import type { Point, Rect } from './geometry';

export type InkColor = 'black' | 'blue' | 'red';

/** RGB 0..1. These are the ink in the output file, so they do not follow the site theme. */
export const INK: Record<InkColor, [number, number, number]> = {
  black: [0.08, 0.08, 0.1],
  blue: [0.05, 0.22, 0.7],
  red: [0.82, 0.1, 0.1],
};

export const HIGHLIGHT: [number, number, number] = [1, 0.86, 0.15];

/** Highlights multiply rather than cover, and stay partly see-through where a reader cannot multiply. */
export const HIGHLIGHT_OPACITY = 0.6;

/** Stroke width in points for boxes, lines, arrows and ink. */
export const STROKE = 2;

export type Corner = 'tl' | 'tr' | 'bl' | 'br';

interface Base {
  id: number;
  /** Index of the page in the source file, from 0. */
  page: number;
  rect: Rect;
}

export interface TextItem extends Base {
  kind: 'text';
  text: string;
  /** Points. */
  size: number;
  color: InkColor;
}

export interface HighlightItem extends Base {
  kind: 'highlight';
}

export interface BoxItem extends Base {
  kind: 'rect';
  color: InkColor;
}

export interface LineItem extends Base {
  kind: 'line' | 'arrow';
  color: InkColor;
  from: Corner;
}

export interface InkItem extends Base {
  kind: 'ink';
  color: InkColor;
  /** Points in 0..1 of the item's box. */
  strokes: Point[][];
}

export interface ImageItem extends Base {
  kind: 'image';
  /** Key of the PNG in the request's image table. */
  image: string;
}

export type Item = TextItem | HighlightItem | BoxItem | LineItem | InkItem | ImageItem;
export type Kind = Item['kind'];

// ---- History -------------------------------------------------------------

export interface History<T> {
  past: T[];
  present: T;
  future: T[];
  /** The state before a drag began, while one is under way. */
  base: T | null;
}

const LIMIT = 100;

export const history = <T>(present: T): History<T> => ({ past: [], present, future: [], base: null });

/**
 * A new state. `transient` marks a step in a drag: it shows at once but is not
 * an undo step of its own; the next ordinary change closes the drag as one.
 */
export function change<T>(h: History<T>, next: T, transient = false): History<T> {
  if (transient) return { ...h, present: next, base: h.base ?? h.present };
  const before = h.base ?? h.present;
  return { past: [...h.past, before].slice(-LIMIT), present: next, future: [], base: null };
}

export function undo<T>(h: History<T>): History<T> {
  if (h.past.length === 0) return h;
  const present = h.base ?? h.present;
  return { past: h.past.slice(0, -1), present: h.past[h.past.length - 1]!, future: [present, ...h.future], base: null };
}

export function redo<T>(h: History<T>): History<T> {
  if (h.future.length === 0) return h;
  return { past: [...h.past, h.base ?? h.present], present: h.future[0]!, future: h.future.slice(1), base: null };
}

// ---- Lines ----------------------------------------------------------------

export function lineFromDrag(start: Point, end: Point): { rect: Rect; from: Corner } {
  const x = Math.min(start.x, end.x);
  const y = Math.min(start.y, end.y);
  const from = `${start.y <= end.y ? 't' : 'b'}${start.x <= end.x ? 'l' : 'r'}` as Corner;
  return { rect: { x, y, w: Math.abs(end.x - start.x), h: Math.abs(end.y - start.y) }, from };
}

export function lineEnds(item: Pick<LineItem, 'rect' | 'from'>): { start: Point; end: Point } {
  const { x, y, w, h } = item.rect;
  const top = item.from[0] === 't';
  const left = item.from[1] === 'l';
  return {
    start: { x: left ? x : x + w, y: top ? y : y + h },
    end: { x: left ? x + w : x, y: top ? y + h : y },
  };
}

/** The two barb ends of an arrow head at `tip`, `length` long, 25 degrees off the shaft. */
export function arrowHead(tail: Point, tip: Point, length: number): [Point, Point] {
  const angle = Math.atan2(tip.y - tail.y, tip.x - tail.x);
  const spread = (25 * Math.PI) / 180;
  const barb = (a: number): Point => ({ x: tip.x - length * Math.cos(a), y: tip.y - length * Math.sin(a) });
  return [barb(angle - spread), barb(angle + spread)];
}

// ---- Ink ------------------------------------------------------------------

/**
 * Drop points closer than `minDist` to the last kept one: a slow finger sends
 * hundreds. The final point always stays, so a stroke ends where it was lifted.
 */
export function simplify(points: Point[], minDist: number): Point[] {
  const out: Point[] = [];
  for (const p of points) {
    const last = out[out.length - 1];
    if (!last || Math.hypot(p.x - last.x, p.y - last.y) >= minDist) out.push(p);
  }
  const end = points[points.length - 1];
  if (end && out[out.length - 1] !== end) out.push(end);
  return out;
}

/** A straight stroke still needs a box with some size to be picked up and moved. */
const INK_MIN = 0.01;

export function inkFromStrokes(strokes: Point[][]): { rect: Rect; strokes: Point[][] } {
  const all = strokes.flat();
  let x1 = Math.min(...all.map((p) => p.x));
  let y1 = Math.min(...all.map((p) => p.y));
  let x2 = Math.max(...all.map((p) => p.x));
  let y2 = Math.max(...all.map((p) => p.y));
  if (x2 - x1 < INK_MIN) [x1, x2] = [(x1 + x2) / 2 - INK_MIN / 2, (x1 + x2) / 2 + INK_MIN / 2];
  if (y2 - y1 < INK_MIN) [y1, y2] = [(y1 + y2) / 2 - INK_MIN / 2, (y1 + y2) / 2 + INK_MIN / 2];
  const w = x2 - x1;
  const h = y2 - y1;
  return {
    rect: { x: x1, y: y1, w, h },
    strokes: strokes.map((s) => s.map((p) => ({ x: (p.x - x1) / w, y: (p.y - y1) / h }))),
  };
}

// ---- Placing --------------------------------------------------------------

/**
 * A picture `width` of the page wide, centred, at its own shape. `aspect` is
 * its height over width in pixels; the page's own shape converts that into
 * page fractions.
 */
export function placeImage(aspect: number, width: number, pageW: number, pageH: number): Rect {
  const h = Math.min(0.9, (width * aspect * pageW) / pageH);
  const w = (h * pageH) / (aspect * pageW);
  return { x: (1 - w) / 2, y: (1 - h) / 2, w, h };
}

/** A new mark of `kind`, placed for a keyboard user who cannot drag one out. */
export function defaultItem(kind: Exclude<Kind, 'image'>, id: number, page: number, index: number): Item {
  const shift = (index % 6) * 0.04;
  const base = { id, page };
  switch (kind) {
    case 'text':
      return { ...base, kind, rect: { x: 0.15, y: 0.2 + shift, w: 0.45, h: 0.04 }, text: 'Text', size: 12, color: 'black' };
    case 'highlight':
      return { ...base, kind, rect: { x: 0.15, y: 0.3 + shift, w: 0.5, h: 0.025 } };
    case 'line':
    case 'arrow':
      return { ...base, kind, rect: { x: 0.3, y: 0.4 + shift, w: 0.3, h: 0.1 }, color: 'red', from: 'tl' };
    case 'ink':
      return {
        ...base,
        kind,
        rect: { x: 0.3, y: 0.4 + shift, w: 0.25, h: 0.06 },
        color: 'blue',
        strokes: [[{ x: 0, y: 1 }, { x: 0.25, y: 0 }, { x: 0.5, y: 1 }, { x: 0.75, y: 0 }, { x: 1, y: 1 }]],
      };
    case 'rect':
      return { ...base, kind, rect: { x: 0.3, y: 0.35 + shift, w: 0.3, h: 0.12 }, color: 'red' };
  }
}
