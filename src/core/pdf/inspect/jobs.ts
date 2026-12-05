/**
 * The jobs the inspector worker runs, kept apart from the worker file so a
 * browser without workers can run the same function on the page.
 */
import { inspectPdf } from './inspect';
import { ENCRYPTED, UNREADABLE, type InspectReply, type InspectRequest } from './protocol';
import { stripMetadata, flattenForm } from './clean';
import { PdfReadError } from '../merge';
import { PDFDocument } from 'pdf-lib';

export { ENCRYPTED, UNREADABLE };
export type { InspectReply, InspectRequest };

export async function handle(r: InspectRequest): Promise<InspectReply> {
  try {
    if (r.job === 'inspect') return { job: 'inspect', report: await inspectPdf(r.bytes) };
    if (r.job === 'count') return { job: 'count', ...(await countPages(r.bytes)) };
    const before = await inspectPdf(r.bytes);
    if (before.encrypted) throw new PdfReadError('encrypted');
    if (r.job === 'strip') {
      const out = await stripMetadata(r.bytes);
      return { job: 'strip', before, after: await inspectPdf(out.bytes), bytes: out.bytes, removed: out.removed };
    }
    const out = await flattenForm(r.bytes);
    return { job: 'flatten', before, bytes: out.bytes, fields: out.fields, signatures: out.signatures };
  } catch (err) {
    if (err instanceof PdfReadError) throw new Error(err.reason === 'encrypted' ? ENCRYPTED : UNREADABLE);
    throw err;
  }
}

/**
 * Just the page count, for counting many files at once without reading every
 * font and image in each. The page tree is never encrypted, so a locked file
 * is counted too.
 */
async function countPages(bytes: Uint8Array): Promise<{ pages: number; encrypted: boolean }> {
  let doc: PDFDocument;
  try {
    doc = await PDFDocument.load(bytes, { ignoreEncryption: true, updateMetadata: false });
  } catch {
    throw new PdfReadError('unreadable');
  }
  return { pages: doc.getPageCount(), encrypted: doc.isEncrypted };
}
