/// <reference lib="webworker" />
import { runJob, type MarkdownJob } from './jobs';

self.onmessage = (e: MessageEvent<{ id: number; req: MarkdownJob }>) => {
  self.postMessage({ id: e.data.id, result: runJob(e.data.req) });
};
