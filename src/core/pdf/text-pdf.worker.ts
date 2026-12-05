import { serve } from '../workers/once';
import { buildTextPdf, type TextPdf, type TextPdfRequest } from './text-pdf';

/** Lays out and writes the text PDF off the main thread. In: TextPdfRequest. Out: TextPdf, bytes transferred. */
serve<TextPdfRequest, TextPdf>(buildTextPdf, (r) => [r.bytes.buffer as ArrayBuffer]);
