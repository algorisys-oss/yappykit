import { serve } from '../../workers/once';
import { runEffect, type EffectRequest } from './registry';
import type { Raster } from './raster';

/** Runs one effect over a full-size image off the main thread. The pixels travel both ways by transfer. */
serve<EffectRequest, Raster>(runEffect, (r) => [r.data.buffer as ArrayBuffer]);
