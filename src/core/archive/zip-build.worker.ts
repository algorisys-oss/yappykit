import { serve } from '../workers/once';
import { buildZip, type ZipItem } from './zip-build';

/** Reads the picked files and writes the ZIP off the main thread. In: ZipItem[]. Out: the archive bytes. */
serve<ZipItem[], Uint8Array>(buildZip, (r) => [r.buffer as ArrayBuffer]);
