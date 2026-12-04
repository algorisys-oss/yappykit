import { serve } from '../workers/once';
import type { BusinessDoc } from './model';
import { buildDocPdf, type DocPdf } from './pdf';

/** Lays out and writes one business document off the main thread. In: BusinessDoc. Out: DocPdf, bytes transferred. */
serve<BusinessDoc, DocPdf>(buildDocPdf, (r) => [r.bytes.buffer as ArrayBuffer]);
