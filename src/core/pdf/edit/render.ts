/**
 * Page pictures for the PDF editing tools, drawn by pdf.js in its own worker
 * (the same setup as ../to-images).
 *
 * The document is opened once and kept while the tool is in use, because the
 * visitor flips between pages and each flip should cost one render, not a
 * re-parse. A page is drawn at the size it is shown, times the screen's pixel
 * ratio, and no larger: this is a preview to place marks on, and the file
 * itself is never rasterised.
 *
 * Browser glue, exercised end to end; the placement maths it feeds is in
 * ./geometry and tested there.
 */
import * as pdfjs from 'pdfjs-dist';
import workerUrl from 'pdfjs-dist/build/pdf.worker.mjs?url';

pdfjs.GlobalWorkerOptions.workerSrc = workerUrl;

/** The file needs a password just to open it. */
export class PdfLockedError extends Error {
  constructor() {
    super('This PDF needs a password to open.');
    this.name = 'PdfLockedError';
  }
}

export interface PdfView {
  pages: number;
  /** The page as seen (its rotation applied), in points. */
  size(index: number): Promise<{ width: number; height: number }>;
  /** Draw page `index` (from 0) into `canvas`, `cssWidth` CSS pixels wide. */
  render(index: number, canvas: HTMLCanvasElement, cssWidth: number): Promise<void>;
  destroy(): void;
}

export async function openPdfView(bytes: Uint8Array): Promise<PdfView> {
  // pdf.js takes the buffer over to its worker; the caller keeps its own copy for writing.
  const task = pdfjs.getDocument({ data: bytes.slice() });
  let doc: pdfjs.PDFDocumentProxy;
  try {
    doc = await task.promise;
  } catch (err) {
    void task.destroy();
    if ((err as { name?: string })?.name === 'PasswordException') throw new PdfLockedError();
    throw err;
  }
  // A page re-rendered before the last render finished would draw twice into one canvas.
  const running = new WeakMap<HTMLCanvasElement, pdfjs.RenderTask>();

  return {
    pages: doc.numPages,
    async size(index) {
      const vp = (await doc.getPage(index + 1)).getViewport({ scale: 1 });
      return { width: vp.width, height: vp.height };
    },
    async render(index, canvas, cssWidth) {
      running.get(canvas)?.cancel();
      const page = await doc.getPage(index + 1);
      const base = page.getViewport({ scale: 1 });
      const ratio = Math.min(2, typeof devicePixelRatio === 'number' ? devicePixelRatio : 1);
      const viewport = page.getViewport({ scale: (cssWidth * ratio) / base.width });
      canvas.width = Math.round(viewport.width);
      canvas.height = Math.round(viewport.height);
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('Canvas 2D is unavailable in this browser.');
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      const task = page.render({ canvas, canvasContext: ctx, viewport } as Parameters<typeof page.render>[0]);
      running.set(canvas, task);
      try {
        await task.promise;
      } catch (err) {
        if ((err as { name?: string })?.name !== 'RenderingCancelledException') throw err;
      } finally {
        if (running.get(canvas) === task) running.delete(canvas);
      }
    },
    destroy() {
      void task.destroy();
    },
  };
}
