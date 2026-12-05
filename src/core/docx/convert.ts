/**
 * Word to PDF, end to end: the .docx read into blocks (./read), laid out by
 * the same engine as Markdown to PDF (../markdown/pdf). This is what the
 * worker runs, and what the page runs itself where there are no workers.
 */
import { buildBlocksPdf, type Paper } from '../markdown/pdf';
import { readDocx, DocxError } from './read';

/**
 * A Word file this large is nearly all pictures, and the tab holds the file,
 * its unpacked parts and the PDF at once. Past it the page says so up front.
 */
export const MAX_DOCX_BYTES = 50 * 1024 * 1024;

export interface DocxPdfRequest {
  bytes: Uint8Array;
  paper: Paper;
  pageNumbers: boolean;
  /** The file's name, for the PDF's own name. */
  name: string;
}

export interface DocxPdf {
  bytes: Uint8Array;
  pages: number;
  /** Characters the built-in PDF fonts cannot draw, printed as "?". */
  unsupported: string[];
  /** Pictures in the document that are not in the PDF. */
  skippedPictures: number;
  /** Kinds of content the document has that the PDF does not carry. */
  notes: string[];
  name: string;
}

/** report.docx becomes report.pdf, minus characters a filesystem refuses. */
export function docxPdfName(fileName: string): string {
  const stem = fileName
    .replace(/\.(docx|docm|dotx|dotm)$/i, '')
    .replace(/[\\/:*?"<>|]+/g, '')
    .replace(/\s+/g, ' ')
    .slice(0, 80)
    .trim();
  return `${stem || 'document'}.pdf`;
}

export async function convertDocx(req: DocxPdfRequest): Promise<DocxPdf> {
  if (req.bytes.byteLength > MAX_DOCX_BYTES) {
    throw new DocxError(`This file is over ${MAX_DOCX_BYTES / 1024 / 1024} MB. Word files up to that size can be converted here.`);
  }
  const content = await readDocx(req.bytes);
  const pdf = await buildBlocksPdf(content.blocks, { paper: req.paper, pageNumbers: req.pageNumbers, title: content.title });
  return {
    bytes: pdf.bytes,
    pages: pdf.pages,
    unsupported: pdf.unsupported,
    skippedPictures: content.skippedPictures + pdf.skippedPictures,
    notes: content.notes,
    name: docxPdfName(req.name),
  };
}
