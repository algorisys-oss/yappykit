/**
 * Packing pictures into one sprite sheet, and the CSS or JSON that finds each
 * one again.
 *
 * Two layouts. A grid gives every picture a cell the size of the largest one,
 * which suits animation frames that a game steps through by index. Tight
 * packing lays pictures in rows, tallest first (the "shelf" method), and
 * suits icons of mixed sizes, where a grid would be mostly empty cells.
 * Padding goes between pictures and around the edge, so a scaled or filtered
 * sprite never picks up a neighbour's edge pixels.
 */

export interface Box {
  w: number;
  h: number;
}

export interface Frame {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface Packed {
  width: number;
  height: number;
  /** One per input box, in input order. */
  frames: Frame[];
}

const EMPTY: Packed = { width: 0, height: 0, frames: [] };

export function packGrid(boxes: readonly Box[], o: { padding: number; columns?: number }): Packed {
  if (boxes.length === 0) return { ...EMPTY, frames: [] };
  const p = o.padding;
  const cw = Math.max(...boxes.map((b) => b.w));
  const ch = Math.max(...boxes.map((b) => b.h));
  const cols = Math.max(1, Math.min(boxes.length, o.columns ?? Math.ceil(Math.sqrt(boxes.length))));
  const rows = Math.ceil(boxes.length / cols);
  return {
    width: p + cols * (cw + p),
    height: p + rows * (ch + p),
    frames: boxes.map((b, i) => ({ x: p + (i % cols) * (cw + p), y: p + Math.floor(i / cols) * (ch + p), w: b.w, h: b.h })),
  };
}

export function packTight(boxes: readonly Box[], padding: number): Packed {
  if (boxes.length === 0) return { ...EMPTY, frames: [] };
  const p = padding;
  const area = boxes.reduce((s, b) => s + (b.w + p) * (b.h + p), 0);
  // Aim for a square sheet, but never narrower than the widest picture.
  const target = Math.max(Math.max(...boxes.map((b) => b.w)) + 2 * p, Math.ceil(Math.sqrt(area)) + p);
  const order = boxes.map((_, i) => i).sort((a, b) => boxes[b]!.h - boxes[a]!.h || boxes[b]!.w - boxes[a]!.w || a - b);
  const frames: Frame[] = new Array(boxes.length);
  let x = p;
  let y = p;
  let shelf = 0;
  let width = 0;
  for (const i of order) {
    const b = boxes[i]!;
    if (x > p && x + b.w + p > target) {
      y += shelf + p;
      x = p;
      shelf = 0;
    }
    frames[i] = { x, y, w: b.w, h: b.h };
    x += b.w + p;
    width = Math.max(width, x);
    shelf = Math.max(shelf, b.h);
  }
  return { width, height: y + shelf + p, frames };
}

/** Class-safe names from file names: no extension or folder, lower case, unique. */
export function spriteNames(files: readonly string[]): string[] {
  const seen = new Map<string, number>();
  return files.map((f) => {
    const base = f.split(/[\\/]/).pop()!.replace(/\.[^.]+$/, '');
    const clean =
      base
        .toLowerCase()
        .replace(/[^a-z0-9_-]+/g, '-')
        .replace(/-+/g, '-')
        .replace(/^-|-$/g, '') || 'sprite';
    const n = (seen.get(clean) ?? 0) + 1;
    seen.set(clean, n);
    return n === 1 ? clean : `${clean}-${n}`;
  });
}

const px = (v: number) => (v === 0 ? '0' : `${-v}px`);

export function spriteCss(p: Packed, names: readonly string[], image: string): string {
  const base = `.sprite {\n  display: inline-block;\n  background-image: url("${image.replace(/["\\]/g, '')}");\n  background-repeat: no-repeat;\n}`;
  const each = p.frames.map(
    (f, i) => `.sprite-${names[i]} {\n  width: ${f.w}px;\n  height: ${f.h}px;\n  background-position: ${px(f.x)} ${px(f.y)};\n}`,
  );
  return [base, ...each].join('\n\n');
}

/** The "JSON hash" frame map that TexturePacker writes and game engines such as Phaser and PixiJS load. */
export function spriteJson(p: Packed, names: readonly string[], image: string): string {
  const frames: Record<string, unknown> = {};
  p.frames.forEach((f, i) => {
    frames[names[i]!] = {
      frame: { x: f.x, y: f.y, w: f.w, h: f.h },
      rotated: false,
      trimmed: false,
      spriteSourceSize: { x: 0, y: 0, w: f.w, h: f.h },
      sourceSize: { w: f.w, h: f.h },
    };
  });
  return JSON.stringify({ frames, meta: { image, size: { w: p.width, h: p.height }, scale: '1' } }, null, 2);
}

export const MAX_SHEET_SIDE = 8192;
export const MAX_SHEET_PIXELS = 40_000_000;
export const MAX_SPRITES = 500;

/** Why this sheet cannot be painted here, or null. */
export function checkSheet(p: Packed): string | null {
  if (p.width > MAX_SHEET_SIDE || p.height > MAX_SHEET_SIDE) {
    return `The sheet would be ${p.width} × ${p.height} pixels, and each side can be up to ${MAX_SHEET_SIDE.toLocaleString('en')}. Try tight packing, fewer columns or fewer pictures.`;
  }
  if (p.width * p.height > MAX_SHEET_PIXELS) return 'The sheet would be over 40 million pixels, more than a browser can paint reliably. Use fewer or smaller pictures.';
  return null;
}

export interface SheetRequest {
  bitmaps: ImageBitmap[];
  packed: Packed;
}

type Ctx = CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D;

/** Draw every picture at its frame. Shared by the worker and the page. */
export function paintSheet(ctx: Ctx, r: SheetRequest, scale = 1): void {
  r.packed.frames.forEach((f, i) => ctx.drawImage(r.bitmaps[i]!, f.x * scale, f.y * scale, f.w * scale, f.h * scale));
}
