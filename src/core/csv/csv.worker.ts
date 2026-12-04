/// <reference lib="webworker" />
import { runCsvJob, type CsvJob } from './jobs';

self.onmessage = (e: MessageEvent<{ id: number; req: CsvJob }>) => {
  self.postMessage({ id: e.data.id, result: runCsvJob(e.data.req) });
};
