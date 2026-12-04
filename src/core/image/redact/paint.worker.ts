import { serve } from '../../workers/once';
import { paintRegions, type PaintRequest } from './paint';

/** Paints redaction boxes off the main thread. In: RGBA pixels and the boxes. Out: the same pixels, painted. */
serve<PaintRequest, ReturnType<typeof paintRegions>>(paintRegions, (r) => [r.data.buffer]);
