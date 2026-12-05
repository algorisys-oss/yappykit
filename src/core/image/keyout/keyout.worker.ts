import { serve } from '../../workers/once';
import { runKeyout, type KeyoutReply, type KeyoutRequest } from './run';

/** Removes a colour, a screen or the paper from one full-size picture off the main thread. Pixels travel both ways by transfer. */
serve<KeyoutRequest, KeyoutReply>(runKeyout, (r) => [r.raster.data.buffer as ArrayBuffer]);
