/**
 * How big an SVG is, and how to ask a browser to draw it at another size.
 *
 * An SVG's own size comes from its root width, height and viewBox, in that
 * order of trust. Relative lengths (%, em) depend on wherever the file is
 * placed, so they count as "no size" rather than a guess.
 */
import { getAttr, parseXml, serializeXml, setAttr } from './xml';

/** CSS pixels per unit, from the CSS absolute-length definitions. */
const UNITS: Record<string, number> = { '': 1, px: 1, in: 96, cm: 96 / 2.54, mm: 96 / 25.4, pt: 96 / 72, pc: 16, q: 96 / 101.6 };

export function parseLength(raw: string | undefined): number | null {
  if (raw === undefined) return null;
  const m = /^\s*([+]?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?)\s*([a-z]*)\s*$/i.exec(raw);
  if (!m) return null;
  const factor = UNITS[m[2]!.toLowerCase()];
  const value = Number(m[1]) * (factor ?? NaN);
  return Number.isFinite(value) && value > 0 ? value : null;
}

export function parseViewBox(raw: string | undefined): [number, number, number, number] | null {
  if (!raw) return null;
  const parts = raw.trim().split(/[\s,]+/).map(Number);
  if (parts.length !== 4 || parts.some((p) => !Number.isFinite(p))) return null;
  if (parts[2]! <= 0 || parts[3]! <= 0) return null;
  return parts as [number, number, number, number];
}

export interface Size {
  width: number;
  height: number;
}

export function intrinsicSize(root: { width?: string; height?: string; viewBox?: string }): Size | null {
  const w = parseLength(root.width);
  const h = parseLength(root.height);
  const vb = parseViewBox(root.viewBox);
  if (w && h) return { width: w, height: h };
  if (vb) {
    const ratio = vb[2] / vb[3];
    if (w) return { width: w, height: w / ratio };
    if (h) return { width: h * ratio, height: h };
    return { width: vb[2], height: vb[3] };
  }
  return null;
}

/** Past this a canvas fails silently in some browsers (Safari's limit is near 16 MP). */
export const MAX_SIDE = 8192;

export type SizeChoice = { kind: 'scale'; scale: number } | { kind: 'width'; width: number };

export function outputSize(base: Size, choice: SizeChoice): Size & { capped: boolean } {
  let k = choice.kind === 'scale' ? choice.scale : choice.width / base.width;
  let capped = false;
  const longest = Math.max(base.width, base.height) * k;
  if (longest > MAX_SIDE) {
    k = MAX_SIDE / Math.max(base.width, base.height);
    capped = true;
  }
  return {
    width: Math.max(1, Math.round(base.width * k)),
    height: Math.max(1, Math.round(base.height * k)),
    capped,
  };
}

/**
 * The same SVG with its root set to `width` x `height` pixels.
 *
 * Drawing an <img> of an SVG onto a canvas at a larger size works in Chromium
 * but rasterises at the file's own size first in other engines, which blurs.
 * Giving the file the target size itself makes every engine draw it as
 * vectors at that size. Without a viewBox a new width and height would crop
 * rather than scale, so the original size becomes the viewBox.
 */
export function sizedSvg(text: string, width: number, height: number): string {
  const doc = parseXml(text);
  const root = doc.root;
  if (!parseViewBox(getAttr(root, 'viewBox'))) {
    const own = intrinsicSize({ width: getAttr(root, 'width'), height: getAttr(root, 'height') });
    if (own) setAttr(root, 'viewBox', `0 0 ${own.width} ${own.height}`);
  }
  setAttr(root, 'width', String(width));
  setAttr(root, 'height', String(height));
  return serializeXml(doc);
}
