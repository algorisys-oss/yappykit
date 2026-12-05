/**
 * The layout of a social image, worked out before anything is drawn.
 *
 * A design (background, title, subtitle, logo, where they go) becomes a scene:
 * a list of drawing operations in the picture's own pixels. The page builds
 * the scene once, measuring text with its own canvas, and the same scene is
 * painted twice: small for the live preview, full size in a worker for the
 * download. So the preview cannot disagree with the file.
 *
 * Text is fitted, never overflowed: the title is as large as fits the text
 * area in both directions, the subtitle follows it at a fixed ratio, and text
 * too long even at the smallest legible size is cut with an ellipsis and
 * reported, so the page can say so rather than draw past the edge.
 */
import type { Box } from './sizes';

export type Measure = (text: string, size: number) => number;

export interface TextFit {
  lines: string[];
  size: number;
}

export interface BlockFit {
  title: TextFit;
  subtitle: TextFit;
  height: number;
  truncated: boolean;
}

export const TITLE_LINE = 1.15;
export const SUBTITLE_LINE = 1.3;
/** The subtitle's size as a share of the title's. */
export const SUBTITLE_RATIO = 0.45;
/** Space between title and subtitle, as a share of the title size. */
const GAP = 0.4;
const ELLIPSIS = '…';

const paragraphsOf = (text: string) => text.split('\n').map((p) => p.trim()).filter(Boolean);

/** Characters of a word that fit one line, at least one so a line always advances. */
function breakWord(word: string, width: number, size: number, measure: Measure): string[] {
  const parts: string[] = [];
  let rest = word;
  while (rest) {
    let n = rest.length;
    while (n > 1 && measure(rest.slice(0, n), size) > width) n--;
    parts.push(rest.slice(0, n));
    rest = rest.slice(n);
  }
  return parts;
}

/**
 * Greedy word wrap. With `split`, a word wider than the line is broken by
 * characters; without, it is left whole so the caller can see it does not fit
 * and try a smaller size first.
 */
function wrap(paragraphs: readonly string[], width: number, size: number, measure: Measure, split: boolean): string[] {
  const lines: string[] = [];
  for (const para of paragraphs) {
    let line = '';
    for (const raw of para.split(/\s+/)) {
      const pieces = split && measure(raw, size) > width ? breakWord(raw, width, size, measure) : [raw];
      for (const word of pieces) {
        const next = line ? `${line} ${word}` : word;
        if (line && measure(next, size) > width) {
          lines.push(line);
          line = word;
        } else line = next;
      }
    }
    if (line) lines.push(line);
  }
  return lines;
}

const linesHeight = (t: TextFit, lh: number) => t.lines.length * t.size * lh;

export function blockHeight(title: TextFit, subtitle: TextFit): number {
  const t = linesHeight(title, TITLE_LINE);
  const s = linesHeight(subtitle, SUBTITLE_LINE);
  const gap = title.lines.length && subtitle.lines.length ? title.size * GAP : 0;
  return t + gap + s;
}

const subtitleSize = (title: number, min: number) => Math.max(Math.min(min, title), Math.round(title * SUBTITLE_RATIO));

/** As many lines as `room` holds, the last ending in an ellipsis when some were dropped. */
function truncate(lines: string[], size: number, lh: number, room: number, width: number, measure: Measure): { lines: string[]; cut: boolean } {
  const fit = Math.max(0, Math.floor((room + 1e-9) / (size * lh)));
  if (fit >= lines.length) return { lines, cut: false };
  const kept = lines.slice(0, fit);
  if (kept.length) {
    let last = kept[kept.length - 1]!;
    while (last && measure(last + ELLIPSIS, size) > width) last = last.slice(0, -1).trimEnd();
    kept[kept.length - 1] = last + ELLIPSIS;
  }
  return { lines: kept, cut: true };
}

/**
 * The largest title size, from max down to min, at which title and subtitle
 * together fit `box`. Measures are per role because the title is bold.
 */
export function fitBlock(
  title: string,
  subtitle: string,
  box: { w: number; h: number },
  measure: { title: Measure; subtitle: Measure },
  limits: { max: number; min: number },
): BlockFit {
  const tp = paragraphsOf(title);
  const sp = paragraphsOf(subtitle);
  const subMin = Math.max(8, Math.round(limits.min * SUBTITLE_RATIO));
  const fits = (t: TextFit, s: TextFit) =>
    t.lines.every((l) => measure.title(l, t.size) <= box.w) &&
    s.lines.every((l) => measure.subtitle(l, s.size) <= box.w) &&
    blockHeight(t, s) <= box.h;

  for (let size = limits.max; size >= limits.min; size--) {
    const t = { lines: wrap(tp, box.w, size, measure.title, false), size };
    const ss = subtitleSize(size, subMin);
    const s = { lines: wrap(sp, box.w, ss, measure.subtitle, false), size: ss };
    if (fits(t, s)) return { title: t, subtitle: s, height: blockHeight(t, s), truncated: false };
  }

  // Too long even at the smallest size: break long words, then keep what fits.
  const size = limits.min;
  const ss = subtitleSize(size, subMin);
  const tLines = wrap(tp, box.w, size, measure.title, true);
  const sLines = wrap(sp, box.w, ss, measure.subtitle, true);
  const t = truncate(tLines, size, TITLE_LINE, box.h, box.w, measure.title);
  const tFit = { lines: t.lines, size };
  const used = linesHeight(tFit, TITLE_LINE) + (tFit.lines.length ? size * GAP : 0);
  const s = t.cut ? { lines: [], cut: sLines.length > 0 } : truncate(sLines, ss, SUBTITLE_LINE, box.h - used, box.w, measure.subtitle);
  const sFit = { lines: s.lines, size: ss };
  return { title: tFit, subtitle: sFit, height: blockHeight(tFit, sFit), truncated: t.cut || s.cut };
}

/** The title's size range for a text area: big enough to read in a feed, never smaller than 12 px. */
export function sizeLimits(area: { w: number; h: number }): { max: number; min: number } {
  const max = Math.max(16, Math.round(Math.min(area.h * 0.28, area.w * 0.12)));
  return { max, min: Math.max(12, Math.round(max * 0.25)) };
}

/* Photo placement. */

export interface Focus {
  x: number;
  y: number;
}

const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n));

/** The part of a photo that fills a w x h frame, centred on the focus point as far as the edges allow. */
export function coverSource(iw: number, ih: number, w: number, h: number, focus: Focus): Box {
  const scale = Math.max(w / iw, h / ih);
  const sw = Math.min(iw, w / scale);
  const sh = Math.min(ih, h / scale);
  return {
    x: clamp(focus.x * iw - sw / 2, 0, iw - sw),
    y: clamp(focus.y * ih - sh / 2, 0, ih - sh),
    w: sw,
    h: sh,
  };
}

/** The focus moved to the centre of the crop it really gives, so dragging past an edge does not pile up. */
export function clampFocus(iw: number, ih: number, w: number, h: number, focus: Focus): Focus {
  const s = coverSource(iw, ih, w, h, focus);
  return { x: (s.x + s.w / 2) / iw, y: (s.y + s.h / 2) / ih };
}

/** A whole photo, as large as fits a w x h frame, in the middle. */
export function containDest(iw: number, ih: number, w: number, h: number): Box {
  const scale = Math.min(w / iw, h / ih);
  const dw = iw * scale;
  const dh = ih * scale;
  return { x: (w - dw) / 2, y: (h - dh) / 2, w: dw, h: dh };
}

/** A CSS linear-gradient line: 0 degrees points up, 90 right, long enough to reach the corners. */
export function gradientLine(w: number, h: number, deg: number) {
  const a = (deg * Math.PI) / 180;
  const dx = Math.sin(a);
  const dy = -Math.cos(a);
  const half = (Math.abs(w * dx) + Math.abs(h * dy)) / 2;
  return { x0: w / 2 - dx * half, y0: h / 2 - dy * half, x1: w / 2 + dx * half, y1: h / 2 + dy * half };
}

/* The scene. */

export type FontFamily = 'sans' | 'serif' | 'mono';

/** Fonts every browser has, so the worker draws with the same letters the page measured. */
export const FONT_STACKS: Record<FontFamily, string> = {
  sans: 'system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
  serif: 'Georgia, "Times New Roman", Times, serif',
  mono: 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace',
};

export const fontOf = (family: FontFamily, weight: number, size: number) => `${weight} ${size}px ${FONT_STACKS[family]}`;

export type Background =
  | { kind: 'solid'; color: string }
  | { kind: 'gradient'; from: string; to: string; angle: number }
  | {
      kind: 'photo';
      /** Index into the bitmaps sent with the scene. */
      image: number;
      iw: number;
      ih: number;
      fit: 'cover' | 'contain';
      focus: Focus;
      /** What fills the frame around a whole ('contain') photo. */
      behind: 'blur' | 'color';
      color: string;
    };

export interface Design {
  width: number;
  height: number;
  /** Where text must stay to be seen everywhere (sizes.keepInside). */
  keep: Box;
  background: Background;
  /** 0 to 1: a black veil over the background so light text reads on a busy photo. */
  dim: number;
  title: string;
  subtitle: string;
  ink: string;
  font: FontFamily;
  align: 'left' | 'center' | 'right';
  valign: 'top' | 'middle' | 'bottom';
  logo: { image: number; iw: number; ih: number } | null;
}

export interface TextOp {
  op: 'text';
  text: string;
  /** The anchor for `align`, and the top of the line (textBaseline 'top'). */
  x: number;
  y: number;
  size: number;
  font: string;
  color: string;
  align: 'left' | 'center' | 'right';
}

export type Op =
  | { op: 'fill'; color: string }
  | { op: 'gradient'; from: string; to: string; x0: number; y0: number; x1: number; y1: number }
  | { op: 'image'; image: number; src?: Box; dest: Box; blur?: boolean }
  | { op: 'shade'; alpha: number }
  | { op: 'ring'; cx: number; cy: number; r: number; width: number; color: string }
  | TextOp;

export interface Scene {
  width: number;
  height: number;
  /** Clip everything to the inscribed circle, leaving the corners clear. */
  circle?: boolean;
  ops: Op[];
  truncated: boolean;
}

/** Operations that paint a background over the whole w x h frame. */
export function backgroundOps(bg: Background, w: number, h: number): Op[] {
  if (bg.kind === 'solid') return [{ op: 'fill', color: bg.color }];
  if (bg.kind === 'gradient') return [{ op: 'gradient', from: bg.from, to: bg.to, ...gradientLine(w, h, bg.angle) }];
  if (bg.fit === 'cover') return [{ op: 'image', image: bg.image, src: coverSource(bg.iw, bg.ih, w, h, bg.focus), dest: { x: 0, y: 0, w, h } }];
  const under: Op =
    bg.behind === 'blur'
      ? { op: 'image', image: bg.image, src: coverSource(bg.iw, bg.ih, w, h, { x: 0.5, y: 0.5 }), dest: { x: 0, y: 0, w, h }, blur: true }
      : { op: 'fill', color: bg.color };
  return [under, { op: 'image', image: bg.image, dest: containDest(bg.iw, bg.ih, w, h) }];
}

const TITLE_WEIGHT = 700;
const SUBTITLE_WEIGHT = 400;

/**
 * Measuring is passed in (canvas measureText on the page, see canvasMeasures),
 * so the layout itself is arithmetic a test can check exactly.
 */
export function buildScene(d: Design, measures: { title: Measure; subtitle: Measure }): Scene {
  const ops = backgroundOps(d.background, d.width, d.height);
  if (d.dim > 0) ops.push({ op: 'shade', alpha: clamp(d.dim, 0, 1) });

  // Padding from the short side, so a thin banner and a tall story both get a margin that looks the same.
  const pad = Math.round(Math.min(d.keep.w, d.keep.h) * 0.08);
  const area = { x: d.keep.x + pad, y: d.keep.y + pad, w: d.keep.w - 2 * pad, h: d.keep.h - 2 * pad };

  let logo: Box | null = null;
  let logoGap = 0;
  if (d.logo) {
    const lh = Math.min(area.h * 0.22, (area.w * 0.5 * d.logo.ih) / d.logo.iw);
    logo = { x: 0, y: 0, w: (lh * d.logo.iw) / d.logo.ih, h: lh };
    logoGap = d.title.trim() || d.subtitle.trim() ? Math.round(area.h * 0.06) : 0;
  }
  const textBox = { w: area.w, h: Math.max(0, area.h - (logo ? logo.h + logoGap : 0)) };
  const fit = fitBlock(d.title, d.subtitle, textBox, measures, sizeLimits(area));
  const block = (logo ? logo.h + logoGap : 0) + fit.height;
  const top = d.valign === 'top' ? area.y : d.valign === 'bottom' ? area.y + area.h - block : area.y + (area.h - block) / 2;
  const anchor = d.align === 'left' ? area.x : d.align === 'right' ? area.x + area.w : area.x + area.w / 2;

  if (logo && d.logo) {
    const x = d.align === 'left' ? area.x : d.align === 'right' ? area.x + area.w - logo.w : area.x + (area.w - logo.w) / 2;
    ops.push({ op: 'image', image: d.logo.image, dest: { x, y: top, w: logo.w, h: logo.h } });
  }

  let y = top + (logo ? logo.h + logoGap : 0);
  const titleFont = fontOf(d.font, TITLE_WEIGHT, fit.title.size);
  for (const line of fit.title.lines) {
    ops.push({ op: 'text', text: line, x: anchor, y, size: fit.title.size, font: titleFont, color: d.ink, align: d.align });
    y += fit.title.size * TITLE_LINE;
  }
  if (fit.title.lines.length && fit.subtitle.lines.length) y += fit.title.size * GAP;
  const subFont = fontOf(d.font, SUBTITLE_WEIGHT, fit.subtitle.size);
  for (const line of fit.subtitle.lines) {
    ops.push({ op: 'text', text: line, x: anchor, y, size: fit.subtitle.size, font: subFont, color: d.ink, align: d.align });
    y += fit.subtitle.size * SUBTITLE_LINE;
  }

  return { width: d.width, height: d.height, ops, truncated: fit.truncated };
}

/** Canvas measuring for a design's font, at any size: what buildScene needs from the page. */
export function canvasMeasures(
  ctx: { font: string; measureText(t: string): { width: number } },
  family: FontFamily,
): { title: Measure; subtitle: Measure } {
  const by = (weight: number): Measure => (text, size) => {
    ctx.font = fontOf(family, weight, size);
    return ctx.measureText(text).width;
  };
  return { title: by(TITLE_WEIGHT), subtitle: by(SUBTITLE_WEIGHT) };
}
