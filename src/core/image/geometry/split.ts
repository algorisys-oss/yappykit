import type { Box, CanvasPlan } from './plan';

/**
 * Cutting a picture into a grid. Edges fall on round(i × width ÷ columns), so
 * leftover pixels are shared out and the tiles meet with no gap and no
 * overlap: 64 pixels in three becomes 21, 22 and 21.
 */

export const SPLIT_PRESETS = [
  { id: '3x1', label: '3 across (carousel panorama)', cols: 3, rows: 1 },
  { id: '2x1', label: '2 across', cols: 2, rows: 1 },
  { id: '3x3', label: '3 × 3 grid', cols: 3, rows: 3 },
  { id: '2x2', label: '2 × 2 grid', cols: 2, rows: 2 },
  { id: '1x3', label: '3 down', cols: 1, rows: 3 },
] as const;

export const MAX_TILES_PER_SIDE = 10;

const edges = (size: number, parts: number) => Array.from({ length: parts + 1 }, (_, i) => Math.round((i * size) / parts));

export function tileRects(width: number, height: number, cols: number, rows: number): Box[] {
  if (cols > width) throw new Error(`A picture ${width} pixels wide cannot be cut into ${cols} columns.`);
  if (rows > height) throw new Error(`A picture ${height} pixels tall cannot be cut into ${rows} rows.`);
  const xs = edges(width, cols);
  const ys = edges(height, rows);
  const out: Box[] = [];
  for (let r = 0; r < rows; r++)
    for (let c = 0; c < cols; c++) out.push({ x: xs[c]!, y: ys[r]!, w: xs[c + 1]! - xs[c]!, h: ys[r + 1]! - ys[r]! });
  return out;
}

export function splitPlans(width: number, height: number, cols: number, rows: number): CanvasPlan[] {
  return tileRects(width, height, cols, rows).map((src) => ({
    width: src.w,
    height: src.h,
    layers: [{ image: 0, src, dest: { x: 0, y: 0, w: src.w, h: src.h } }],
  }));
}

/** Numbered from 1 in reading order, padded so 10 sorts after 9 in a file list. */
export function tileName(name: string, index: number, count: number, ext: string): string {
  const dot = name.lastIndexOf('.');
  const stem = (dot > 0 ? name.slice(0, dot) : name) || 'image';
  return `${stem}-split-${String(index + 1).padStart(String(count).length, '0')}.${ext}`;
}
