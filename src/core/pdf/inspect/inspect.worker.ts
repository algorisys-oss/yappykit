import { serve } from '../../workers/once';
import { handle } from './jobs';
import type { InspectRequest, InspectReply } from './protocol';

/** Parses, strips or flattens one PDF off the main thread. Out: the report(s), bytes transferred. */
serve<InspectRequest, InspectReply>(handle, (r) => {
  const out: Transferable[] = [];
  if ((r.job === 'strip' || r.job === 'flatten') && r.bytes) out.push(r.bytes.buffer as ArrayBuffer);
  return out;
});
