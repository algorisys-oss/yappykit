import { serve } from '../workers/once';
import { runUnzipJob, type UnzipJob } from './unzip';

/** Lists or unpacks a ZIP off the main thread: CRC checks and inflating are CPU work. */
serve<UnzipJob, Awaited<ReturnType<typeof runUnzipJob>>>(runUnzipJob, (r) =>
  // Each unpacked entry owns its buffer; a Set guards against handing one over twice.
  Array.isArray(r) ? [...new Set(r.map((b) => b.buffer as ArrayBuffer))] : [],
);
