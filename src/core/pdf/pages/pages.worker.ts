import { serve } from '../../workers/once';
import { buildPdfs, inspectPdf } from './build';
import type { PagesRequest, PagesReply } from './client';

/** pdf-lib work for the page tools, off the main thread: reading a file, or writing plans out. */
serve<PagesRequest, PagesReply>(
  (req) => (req.op === 'inspect' ? inspectPdf(req.bytes) : buildPdfs(req.sources, req.plans)),
  (r) => (Array.isArray(r) ? r.map((b) => b.buffer as ArrayBuffer) : []),
);
