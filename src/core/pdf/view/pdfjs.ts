/**
 * The pdf.js glue the PDF viewer tools share: open a file, measure its pages,
 * draw one page into a canvas, read a page's text runs and the outline.
 *
 * pdf.js parses in its own worker, set up exactly as ../to-images does. Only
 * the final painting of a page onto a canvas happens on this thread, one page
 * at a time, which is the part a browser can only do here.
 *
 * Browser-only (pdf.js cannot load under jsdom; see ../plan), so the decisions
 * this module needs live in the pure, tested files beside it.
 */
import * as pdfjs from 'pdfjs-dist';
import workerUrl from 'pdfjs-dist/build/pdf.worker.mjs?url';
import { PdfPasswordError } from '../to-text';
import type { TextItem } from '../text-layout';
import type { OutlineNode } from './outline';

export { PdfPasswordError } from '../to-text';

pdfjs.GlobalWorkerOptions.workerSrc = workerUrl;

export type PdfDoc = pdfjs.PDFDocumentProxy;

export interface OpenPdf {
  doc: PdfDoc;
  /** Frees the parsed document and its worker. Call it when the file is replaced. */
  close: () => void;
}

/** The file could not be parsed as a PDF at all. */
export class PdfOpenError extends Error {
  constructor() {
    super('This file could not be read as a PDF.');
    this.name = 'PdfOpenError';
  }
}

export async function openPdf(file: Blob): Promise<OpenPdf> {
  const data = new Uint8Array(await file.arrayBuffer());
  const task = pdfjs.getDocument({ data });
  try {
    const doc = await task.promise;
    return { doc, close: () => void task.destroy() };
  } catch (err) {
    void task.destroy();
    if ((err as { name?: string })?.name === 'PasswordException') throw new PdfPasswordError();
    throw new PdfOpenError();
  }
}

export interface PageSize {
  /** In PDF points, as the page is shown: its own rotation is applied. */
  width: number;
  height: number;
}

/** Every page's size, so a long document can be laid out before any page is drawn. */
export async function pageSizes(doc: PdfDoc): Promise<PageSize[]> {
  const out: PageSize[] = [];
  for (let i = 1; i <= doc.numPages; i++) {
    const page = await doc.getPage(i);
    const v = page.getViewport({ scale: 1 });
    out.push({ width: v.width, height: v.height });
  }
  return out;
}

export interface Drawing {
  promise: Promise<void>;
  cancel: () => void;
}

/**
 * Draw page `n` into `canvas` at `scale` device pixels per point. The caller
 * sizes the canvas. With `offset`, the page is shifted up and left by that
 * many points first, so a canvas the size of a region holds just that region
 * and no full-page bitmap is ever allocated for it.
 *
 * A cancelled drawing rejects; callers that cancel ignore that rejection.
 */
export function drawPage(
  doc: PdfDoc,
  n: number,
  canvas: HTMLCanvasElement,
  scale: number,
  offset?: { x: number; y: number },
): Drawing {
  let task: { cancel: () => void } | null = null;
  let cancelled = false;
  const promise = (async () => {
    const page = await doc.getPage(n);
    if (cancelled) throw new Error('Cancelled');
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas 2D is unavailable in this browser.');
    // Unpainted canvas is transparent; a page with no background of its own
    // should still read as white paper, on screen and in a saved image.
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    const render = page.render({
      canvas,
      canvasContext: ctx,
      viewport: page.getViewport({ scale }),
      ...(offset ? { transform: [1, 0, 0, 1, -offset.x * scale, -offset.y * scale] } : {}),
    } as Parameters<typeof page.render>[0]);
    task = render;
    await render.promise;
  })();
  return {
    promise,
    cancel: () => {
      cancelled = true;
      task?.cancel();
    },
  };
}

/** Page `n`'s text runs, positioned in PDF space, as ../text-layout expects them. */
export async function pageItems(doc: PdfDoc, n: number): Promise<TextItem[]> {
  const page = await doc.getPage(n);
  const content = await page.getTextContent();
  const items: TextItem[] = [];
  for (const it of content.items) {
    // Marked-content entries carry structure, not text.
    if (!('str' in it)) continue;
    items.push({
      str: it.str,
      x: it.transform[4] as number,
      y: it.transform[5] as number,
      width: it.width,
      height: it.height,
    });
  }
  return items;
}

/**
 * Map a box in PDF space (y up) to CSS pixels on page `n` drawn at `cssScale`,
 * through pdf.js's own viewport so a rotated page maps correctly.
 */
export async function toViewportBox(
  doc: PdfDoc,
  n: number,
  cssScale: number,
  r: { x: number; y: number; width: number; height: number },
): Promise<{ left: number; top: number; width: number; height: number }> {
  const v = (await doc.getPage(n)).getViewport({ scale: cssScale });
  const [x1, y1] = v.convertToViewportPoint(r.x, r.y) as [number, number];
  const [x2, y2] = v.convertToViewportPoint(r.x + r.width, r.y + r.height) as [number, number];
  return { left: Math.min(x1, x2), top: Math.min(y1, y2), width: Math.abs(x2 - x1), height: Math.abs(y2 - y1) };
}

/** The bookmarks, each resolved to a page number where the PDF allows it. */
export async function readOutline(doc: PdfDoc): Promise<OutlineNode[]> {
  const raw = await doc.getOutline().catch(() => null);
  if (!raw) return [];
  type Raw = { title: string; dest: string | unknown[] | null; items: Raw[] };
  const pageOf = async (dest: Raw['dest']): Promise<number | null> => {
    try {
      const explicit = typeof dest === 'string' ? await doc.getDestination(dest) : dest;
      const target = explicit?.[0];
      if (typeof target === 'number') return target + 1;
      if (target && typeof target === 'object') return (await doc.getPageIndex(target as Parameters<PdfDoc['getPageIndex']>[0])) + 1;
    } catch {
      // A broken destination: the entry is still listed, without a link.
    }
    return null;
  };
  const walk = async (list: Raw[]): Promise<OutlineNode[]> =>
    Promise.all(list.map(async (n) => ({ title: n.title, page: await pageOf(n.dest), items: await walk(n.items ?? []) })));
  return walk(raw as Raw[]);
}
