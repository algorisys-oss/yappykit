/// <reference lib="webworker" />
import { runScan, type ScanRequest } from './scan';

self.onmessage = (e: MessageEvent<{ id: number; req: ScanRequest }>) => {
  self.postMessage({ id: e.data.id, result: runScan(e.data.req) });
};
