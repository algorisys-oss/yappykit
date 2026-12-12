import { serve } from '../workers/once';
import { buildBulk, type BulkRequest, type BulkResult } from './bulk';

/** Draws every code and writes the ZIP off the main thread. In: BulkRequest. Out: the archive and what failed. */
serve<BulkRequest, BulkResult>(buildBulk, (r) => [r.zip.buffer as ArrayBuffer]);
