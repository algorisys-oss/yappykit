/**
 * Paint contact sheet pages (./contact) onto whatever surface the caller has:
 * an OffscreenCanvas in the worker, a page canvas where there is none.
 */
import { checkOutput } from '../geometry/plan';
import { paintSheet, type SheetItem, type SheetPage, type SheetPainter } from './contact';

export interface SheetRequest<I> {
  pages: SheetPage[];
  /** Every picture, in order; each page draws its own slice. */
  items: SheetItem<I>[];
  type: string;
  quality?: number;
  background: string;
  ink: string;
}

export interface SheetResult {
  blobs: Blob[];
}

export interface SheetSurface<I> {
  ctx: SheetPainter<I>;
  toBlob(type: string, quality?: number): Promise<Blob>;
}

export async function renderSheets<I>(req: SheetRequest<I>, surface: (w: number, h: number) => SheetSurface<I>): Promise<SheetResult> {
  for (const p of req.pages) {
    const tooBig = checkOutput(p.width, p.height);
    if (tooBig) throw new Error(tooBig);
  }
  const blobs: Blob[] = [];
  for (const page of req.pages) {
    const s = surface(page.width, page.height);
    paintSheet(s.ctx, page, req.items.slice(page.first, page.first + page.count), { background: req.background, ink: req.ink });
    blobs.push(await s.toBlob(req.type, req.quality));
  }
  return { blobs };
}
