/**
 * Looking at the pages: small thumbnails to choose from, and the low-resolution
 * renders the blank-page finder measures. Browser glue around pdfjs, set up as
 * in ../to-images; pdf.js parses in its own worker.
 *
 * Renders run one at a time. A long document scrolled quickly would otherwise
 * start dozens of canvases at once, and the visitor sees the first ones sooner
 * when they are not sharing the machine with the rest.
 */
import * as pdfjs from 'pdfjs-dist';
import workerUrl from 'pdfjs-dist/build/pdf.worker.mjs?url';
import { measureInk, SCAN_PX, type InkMeasure } from './blank';

pdfjs.GlobalWorkerOptions.workerSrc = workerUrl;

/** Thumbnail long edge in pixels: sharp at the tile size on a 2x screen, and a few KB each. */
export const THUMB_PX = 220;

/**
 * Pages past this many get a numbered tile instead of a picture. Each thumbnail
 * is small, but a thousand-page file would still mean a thousand renders the
 * visitor mostly never scrolls to; the page range box reaches every page.
 */
export const MAX_THUMBS = 300;

export interface PdfView {
  pageCount: number;
  /** An object URL of a JPEG of page `n` (1-based). The caller revokes it. */
  thumbnail(n: number): Promise<string>;
  ink(n: number): Promise<InkMeasure>;
  destroy(): void;
}

export async function openView(bytes: Uint8Array): Promise<PdfView> {
  // pdf.js takes ownership of the buffer it is given, and the page still needs its copy.
  const task = pdfjs.getDocument({ data: bytes.slice() });
  const doc = await task.promise;
  let queue: Promise<unknown> = Promise.resolve();
  let closed = false;

  /** Render page n into a white canvas whose long edge is `px`, then hand it to `use`. */
  function render<T>(n: number, px: number, use: (canvas: HTMLCanvasElement) => Promise<T> | T): Promise<T> {
    const job = queue.then(async () => {
      if (closed) throw new Error('closed');
      const page = await doc.getPage(n);
      const base = page.getViewport({ scale: 1 });
      const scale = px / Math.max(base.width, base.height);
      const viewport = page.getViewport({ scale });
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.round(viewport.width));
      canvas.height = Math.max(1, Math.round(viewport.height));
      const ctx = canvas.getContext('2d', { willReadFrequently: true });
      if (!ctx) throw new Error('Canvas 2D is unavailable in this browser.');
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      await page.render({ canvas, canvasContext: ctx, viewport } as Parameters<typeof page.render>[0]).promise;
      try {
        return await use(canvas);
      } finally {
        page.cleanup();
        canvas.width = 0;
        canvas.height = 0;
      }
    });
    queue = job.catch(() => undefined);
    return job;
  }

  return {
    pageCount: doc.numPages,
    thumbnail: (n) =>
      render(n, THUMB_PX, async (canvas) => {
        const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.8));
        if (!blob) throw new Error('This browser could not encode the page.');
        return URL.createObjectURL(blob);
      }),
    ink: (n) =>
      render(n, SCAN_PX, (canvas) => {
        const data = canvas.getContext('2d')!.getImageData(0, 0, canvas.width, canvas.height);
        return measureInk(data.data, canvas.width, canvas.height);
      }),
    destroy() {
      closed = true;
      void task.destroy();
    },
  };
}
