/**
 * Drawing one PDF page into a canvas for the stamping tools' live preview.
 *
 * The preview is the real output: the page comes back from the pdf-lib worker
 * and pdf.js draws it exactly as a viewer would, rotation and CropBox
 * included. A drawing of where the stamp "should" go could disagree with the
 * file; this cannot.
 *
 * Browser only: pdf.js cannot load under jsdom (see ../plan.ts). It parses in
 * its own worker, as in ../to-images.ts.
 */
import * as pdfjs from 'pdfjs-dist';
import workerUrl from 'pdfjs-dist/build/pdf.worker.mjs?url';
import { renderSize } from '../plan';

pdfjs.GlobalWorkerOptions.workerSrc = workerUrl;

export interface Rendered {
  /** The page as displayed, in points. */
  width: number;
  height: number;
}

/**
 * Render page `pageNumber` (1-based) of `bytes` at `cssWidth` CSS pixels
 * wide, sharp on high-density screens. It draws into a fresh canvas and only
 * then copies onto `target`, so two quick renders never fight over one canvas,
 * which pdf.js refuses.
 */
export async function renderPage(bytes: Uint8Array, pageNumber: number, target: HTMLCanvasElement, cssWidth: number): Promise<Rendered> {
  // pdf.js takes ownership of the buffer it is given, so it gets a copy.
  const task = pdfjs.getDocument({ data: bytes.slice() });
  try {
    const doc = await task.promise;
    const page = await doc.getPage(Math.min(Math.max(1, pageNumber), doc.numPages));
    const base = page.getViewport({ scale: 1 });
    const density = Math.min(globalThis.devicePixelRatio || 1, 2);
    const size = renderSize(base.width, base.height, (cssWidth * density) / base.width);

    const canvas = document.createElement('canvas');
    canvas.width = size.width;
    canvas.height = size.height;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas 2D is unavailable in this browser.');
    // Paper is white; an unpainted canvas would show the page background through.
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    await page.render({ canvas, canvasContext: ctx, viewport: page.getViewport({ scale: size.scale }) } as Parameters<typeof page.render>[0]).promise;

    target.width = canvas.width;
    target.height = canvas.height;
    target.getContext('2d')?.drawImage(canvas, 0, 0);
    canvas.width = 0;
    canvas.height = 0;
    page.cleanup();
    return { width: base.width, height: base.height };
  } finally {
    void task.destroy();
  }
}
