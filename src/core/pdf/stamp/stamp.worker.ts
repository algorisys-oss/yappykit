import { serve } from '../../workers/once';
import { handleStamp, type StampReply, type StampRequest } from './ops';

/** Reads, stamps and re-lays out PDFs off the main thread. In: StampRequest. Out: StampReply, bytes transferred. */
serve<StampRequest, StampReply>(handleStamp, (r) => (r.kind === 'result' ? [r.result.bytes.buffer as ArrayBuffer] : []));
