/**
 * A contact sheet: many pictures as small cells on one image, each with its
 * file name under it, so a folder can be checked, chosen from or printed at a
 * glance.
 *
 * Every cell has the same shape and each picture is fitted whole inside it,
 * never cropped, because the point of a contact sheet is to see what each file
 * really holds. Nothing is enlarged past its own size either.
 *
 * For print the sheet is cut into pages: as many whole rows as fit the page
 * height, so a row never splits across two sheets of paper.
 */
import type { Box, Size } from '../geometry/plan';

export interface SheetOptions {
  columns: number;
  /** Width of the whole sheet in pixels. */
  width: number;
  /** Space around every cell, in pixels. */
  gap: number;
  /** Shape of each cell: width divided by height. */
  ratio: number;
  labels: boolean;
}

export interface SheetPage {
  width: number;
  height: number;
  /** Index of the first picture on this page, and how many it holds. */
  first: number;
  count: number;
  cells: Box[];
  labels: Box[];
  labelHeight: number;
  fontSize: number;
}

/** The picture fitted whole inside the cell, centred, never past its own size. */
export function containIn(size: Size, cell: Box): Box {
  const s = Math.min(1, cell.w / size.width, cell.h / size.height);
  const w = Math.max(1, Math.round(size.width * s));
  const h = Math.max(1, Math.round(size.height * s));
  return { x: cell.x + Math.floor((cell.w - w) / 2), y: cell.y + Math.floor((cell.h - h) / 2), w, h };
}

/**
 * Lay `count` pictures out. With a `pageHeight`, every page is exactly that
 * tall and holds whole rows; without one, there is a single sheet as tall as
 * the rows need.
 */
export function sheetPages(count: number, o: SheetOptions, pageHeight: number | null): SheetPage[] {
  const columns = Math.max(1, Math.round(o.columns));
  const gap = Math.max(0, Math.round(o.gap));
  const cellW = Math.floor((o.width - gap * (columns + 1)) / columns);
  if (cellW < 8) throw new Error('Too many columns for this width: each picture would be less than 8 pixels wide.');
  const cellH = Math.max(1, Math.round(cellW / o.ratio));
  const fontSize = o.labels ? Math.max(10, Math.round(cellW * 0.08)) : 0;
  const labelHeight = o.labels ? Math.round(fontSize * 1.8) : 0;
  const pitch = cellH + labelHeight + gap;
  const totalRows = Math.max(1, Math.ceil(count / columns));
  const rowsPerPage = pageHeight === null ? totalRows : Math.floor((pageHeight - gap) / pitch);
  if (rowsPerPage < 1) throw new Error('The pictures are too tall for one page. Use more columns.');

  const pages: SheetPage[] = [];
  for (let first = 0; first < count || pages.length === 0; first += rowsPerPage * columns) {
    const n = Math.min(count - first, rowsPerPage * columns);
    const cells: Box[] = [];
    const labels: Box[] = [];
    for (let i = 0; i < n; i++) {
      const x = gap + (i % columns) * (cellW + gap);
      const y = gap + Math.floor(i / columns) * pitch;
      cells.push({ x, y, w: cellW, h: cellH });
      labels.push({ x, y: y + cellH, w: cellW, h: labelHeight });
    }
    const rows = Math.max(1, Math.ceil(n / columns));
    pages.push({
      width: o.width,
      height: pageHeight ?? gap + rows * pitch,
      first,
      count: n,
      cells,
      labels,
      labelHeight,
      fontSize,
    });
    if (n <= 0) break;
  }
  return pages;
}

/** A file name cut in the middle to fit, so the start and the extension both stay readable. */
export function fitLabel(name: string, maxWidth: number, measure: (s: string) => number): string {
  if (measure(name) <= maxWidth) return name;
  const dot = name.lastIndexOf('.');
  const ext = dot > 0 && name.length - dot <= 6 ? name.slice(dot) : '';
  const stem = ext ? name.slice(0, dot) : name;
  for (let keep = stem.length - 1; keep >= 0; keep--) {
    const head = stem.slice(0, Math.ceil(keep / 2));
    const tail = stem.slice(stem.length - Math.floor(keep / 2));
    const out = `${head}…${tail}${ext}`;
    if (measure(out) <= maxWidth) return out;
  }
  return '…';
}

/** The calls paintSheet makes, so a test can record them and a worker can pass an OffscreenCanvas context. */
export interface SheetPainter<I> {
  fillStyle: unknown;
  font: string;
  textAlign: string;
  textBaseline: string;
  imageSmoothingEnabled: boolean;
  imageSmoothingQuality: string;
  fillRect(x: number, y: number, w: number, h: number): void;
  drawImage(image: I, x: number, y: number, w: number, h: number): void;
  fillText(text: string, x: number, y: number): void;
  measureText(text: string): { width: number };
}

export interface SheetItem<I> {
  image: I;
  width: number;
  height: number;
  name: string;
}

export function paintSheet<I>(
  ctx: SheetPainter<I>,
  page: SheetPage,
  items: readonly SheetItem<I>[],
  colours: { background: string; ink: string },
): void {
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.fillStyle = colours.background;
  ctx.fillRect(0, 0, page.width, page.height);
  ctx.font = `${page.fontSize}px system-ui, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  items.forEach((item, i) => {
    const cell = page.cells[i];
    if (!cell) return;
    const d = containIn(item, cell);
    ctx.drawImage(item.image, d.x, d.y, d.w, d.h);
    if (page.labelHeight > 0) {
      const l = page.labels[i]!;
      ctx.fillStyle = colours.ink;
      ctx.fillText(fitLabel(item.name, l.w - 4, (s) => ctx.measureText(s).width), l.x + l.w / 2, l.y + l.h / 2);
    }
  });
}
