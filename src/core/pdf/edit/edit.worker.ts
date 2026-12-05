import { serve } from '../../workers/once';
import { applyEdits, inspectPdf, type EditRequest } from './apply';

export type EditJob = { op: 'inspect'; bytes: Uint8Array } | ({ op: 'apply' } & EditRequest);

/**
 * pdf-lib off the main thread: reading a picked file's page count, and writing
 * the marks and page changes. Bytes of the written file are transferred back.
 */
serve<EditJob, unknown>(
  (job) => (job.op === 'inspect' ? inspectPdf(job.bytes) : applyEdits(job)),
  (r) => (r && typeof r === 'object' && 'bytes' in r ? [(r as { bytes: Uint8Array }).bytes.buffer as ArrayBuffer] : []),
);
