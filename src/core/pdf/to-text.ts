/**
 * Reading the text layer out of a PDF.
 *
 * pdf.js does the parsing, in its own worker (the same setup as ./to-images),
 * and hands back each page's text runs with their positions. ./text-layout turns
 * those runs back into lines and paragraphs; that half is pure and tested, this
 * half is the browser glue and is exercised end to end.
 *
 * Nothing is rasterised: reading the text layer needs no canvas, which is why a
 * hundred-page document reads in seconds and costs almost no memory.
 */
import * as pdfjs from 'pdfjs-dist';
import workerUrl from 'pdfjs-dist/build/pdf.worker.mjs?url';
import { itemsToText, type TextItem } from './text-layout';

pdfjs.GlobalWorkerOptions.workerSrc = workerUrl;

/** The PDF is encrypted with an open password, which this tool does not ask for. */
export class PdfPasswordError extends Error {
  constructor() {
    super('This PDF needs a password to open.');
    this.name = 'PdfPasswordError';
  }
}

/** One string per page, in page order; a page with no text layer is ''. */
export async function pdfToText(
  file: File,
  onProgress?: (fraction: number) => void,
  signal?: AbortSignal,
): Promise<string[]> {
  const data = new Uint8Array(await file.arrayBuffer());
  const task = pdfjs.getDocument({ data });
  let doc: pdfjs.PDFDocumentProxy;
  try {
    doc = await task.promise;
  } catch (err) {
    void task.destroy();
    if ((err as { name?: string })?.name === 'PasswordException') throw new PdfPasswordError();
    throw err;
  }

  const pages: string[] = [];
  try {
    for (let i = 1; i <= doc.numPages; i++) {
      signal?.throwIfAborted();
      const page = await doc.getPage(i);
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
      pages.push(itemsToText(items));
      page.cleanup();
      onProgress?.(i / doc.numPages);
    }
  } finally {
    void task.destroy();
  }
  return pages;
}
