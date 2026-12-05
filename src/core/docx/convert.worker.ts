import { serve } from '../workers/once';
import { convertDocx, type DocxPdf, type DocxPdfRequest } from './convert';

/** Reads the .docx and writes the PDF off the main thread. In: DocxPdfRequest. Out: DocxPdf, bytes transferred. */
serve<DocxPdfRequest, DocxPdf>(convertDocx, (r) => [r.bytes.buffer as ArrayBuffer]);
