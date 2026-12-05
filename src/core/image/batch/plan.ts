/**
 * One short pipeline applied to every picture in a batch: turn and flip, crop
 * to a ratio, resize, re-encode. Each picture's whole pipeline becomes ONE
 * canvas plan (../geometry/plan): a single matrix from source pixels to output
 * pixels, so a picture is resampled once however many steps there are, and the
 * shared painter draws it in a worker.
 *
 * The order is fixed and is the order people think in: first make the picture
 * stand the right way up, then choose the part to keep, then set its size.
 * A crop to 4:5 after a quarter turn is therefore 4:5 as seen, not as stored.
 *
 * Resizing never stretches. "Exact" crops to the target's shape first, the way
 * the single-image resizer covers; "Fit within" and the percentage keep the
 * shape. "Fit within" leaves a smaller picture alone unless enlarging is asked
 * for, because enlarging adds no detail and only makes the file bigger.
 */
import { uniqueNames } from '../../archive/zip';
import { geometryName, outputType, type Box, type CanvasPlan, type Matrix, type OutputType, type Size } from '../geometry/plan';

export type Turn = 0 | 90 | 180 | 270;

export type Anchor =
  | 'top-left' | 'top' | 'top-right'
  | 'left' | 'centre' | 'right'
  | 'bottom-left' | 'bottom' | 'bottom-right';

export const ANCHORS: readonly Anchor[] = [
  'top-left', 'top', 'top-right', 'left', 'centre', 'right', 'bottom-left', 'bottom', 'bottom-right',
];

export type ResizeStep =
  | { kind: 'none' }
  /** Either side may be null, meaning "any". */
  | { kind: 'fit'; width: number | null; height: number | null; enlarge: boolean }
  | { kind: 'exact'; width: number; height: number; anchor: Anchor }
  | { kind: 'percent'; percent: number };

export interface BatchSteps {
  turn: Turn;
  /** Left to right, applied to the picture as it stands after the turn. */
  mirror: boolean;
  /** Top to bottom, likewise. */
  flip: boolean;
  /** Width divided by height. */
  crop: { ratio: number; anchor: Anchor } | null;
  resize: ResizeStep;
}

export const NO_STEPS: BatchSteps = { turn: 0, mirror: false, flip: false, crop: null, resize: { kind: 'none' } };

export type FormatChoice = 'keep' | OutputType;

export interface BatchPlan {
  plan: CanvasPlan;
  width: number;
  height: number;
  /** Part of the picture is left out. */
  cropped: boolean;
  /** The result is larger than the part of the picture it came from. */
  enlarged: boolean;
  /** "Fit within" found the picture already small enough and left its size alone. */
  kept: boolean;
}

const px = (n: number) => Math.max(1, Math.round(n));

/** The largest box of `ratio` (width / height) inside w × h, placed by the anchor. */
export function anchorBox(w: number, h: number, ratio: number, anchor: Anchor): Box {
  const bw = Math.min(w, px(h * ratio));
  const bh = Math.min(h, px(bw / ratio));
  const col = anchor.endsWith('left') ? 0 : anchor.endsWith('right') ? 2 : 1;
  const row = anchor.startsWith('top') ? 0 : anchor.startsWith('bottom') ? 2 : 1;
  return { x: Math.floor(((w - bw) * col) / 2), y: Math.floor(((h - bh) * row) / 2), w: bw, h: bh };
}

/** A then B, as one matrix: apply `first`, then `then`. */
function compose(then: Matrix, first: Matrix): Matrix {
  const [a, b, c, d, e, f] = then;
  const [A, B, C, D, E, F] = first;
  return [a * A + c * B, b * A + d * B, a * C + c * D, b * C + d * D, a * E + c * F + e, b * E + d * F + f];
}

function turnMatrix(w: number, h: number, turn: Turn): Matrix {
  switch (turn) {
    case 90:
      return [0, 1, -1, 0, h, 0];
    case 180:
      return [-1, 0, 0, -1, w, h];
    case 270:
      return [0, -1, 1, 0, 0, w];
    default:
      return [1, 0, 0, 1, 0, 0];
  }
}

export function batchPlan(source: Size, steps: BatchSteps, type: OutputType = 'image/png'): BatchPlan {
  const { width: W, height: H } = source;
  const sideways = steps.turn === 90 || steps.turn === 270;
  const ow = sideways ? H : W;
  const oh = sideways ? W : H;

  let m = turnMatrix(W, H, steps.turn);
  if (steps.mirror) m = compose([-1, 0, 0, 1, ow, 0], m);
  if (steps.flip) m = compose([1, 0, 0, -1, 0, oh], m);

  let box: Box = steps.crop ? anchorBox(ow, oh, steps.crop.ratio, steps.crop.anchor) : { x: 0, y: 0, w: ow, h: oh };
  const r = steps.resize;
  if (r.kind === 'exact') {
    const inner = anchorBox(box.w, box.h, px(r.width) / px(r.height), r.anchor);
    box = { x: box.x + inner.x, y: box.y + inner.y, w: inner.w, h: inner.h };
  }
  const cropped = box.w < ow || box.h < oh;

  let outW = box.w;
  let outH = box.h;
  let kept = false;
  if (r.kind === 'exact') {
    outW = px(r.width);
    outH = px(r.height);
  } else if (r.kind === 'percent') {
    outW = px((box.w * r.percent) / 100);
    outH = px((box.h * r.percent) / 100);
  } else if (r.kind === 'fit' && (r.width || r.height)) {
    const scale = Math.min(r.width ? r.width / box.w : Infinity, r.height ? r.height / box.h : Infinity);
    if (scale >= 1 && !r.enlarge) kept = scale > 1;
    else {
      outW = px(box.w * scale);
      outH = px(box.h * scale);
    }
  }

  m = compose([outW / box.w, 0, 0, outH / box.h, 0, 0], compose([1, 0, 0, 1, -box.x, -box.y], m));
  return {
    plan: {
      width: outW,
      height: outH,
      ...(type === 'image/jpeg' ? { background: '#ffffff' } : {}),
      layers: [{ image: 0, dest: { x: 0, y: 0, w: W, h: H }, matrix: m }],
    },
    width: outW,
    height: outH,
    cropped,
    enlarged: outW > box.w || outH > box.h,
    kept,
  };
}

/** The format to write: the visitor's choice, or theirs kept when a canvas can write it. */
export function batchOutputType(inputMime: string, choice: FormatChoice): OutputType {
  return choice === 'keep' ? outputType(inputMime) : choice;
}

/** Output names for the batch, each `<stem>-<suffix>.<ext>` and never two the same. */
export function batchName(names: readonly string[], suffix: string, exts: readonly string[]): string[] {
  return uniqueNames(names.map((n, i) => geometryName(n, suffix, exts[i]!)));
}

export interface BatchSummary {
  count: number;
  kept: number;
  enlarged: number;
  cropped: number;
  /** The distinct output sizes, in order of first appearance. */
  sizes: string[];
}

export function summarise(plans: readonly BatchPlan[]): BatchSummary {
  const sizes = [...new Set(plans.map((p) => `${p.width} × ${p.height}`))];
  return {
    count: plans.length,
    kept: plans.filter((p) => p.kept).length,
    enlarged: plans.filter((p) => p.enlarged).length,
    cropped: plans.filter((p) => p.cropped).length,
    sizes,
  };
}
