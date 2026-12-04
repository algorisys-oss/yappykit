import { serve } from '../../workers/once';
import { diffPixels, type DiffRequest, type DiffResult } from './diff';

/** Compares two same-size RGBA buffers off the main thread. In: DiffRequest. Out: the count and a highlight mask. */
serve<DiffRequest, DiffResult>(diffPixels, (r) => [r.mask.buffer]);
