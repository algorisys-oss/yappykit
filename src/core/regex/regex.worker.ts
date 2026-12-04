/// <reference lib="webworker" />
import { runRegex, type RegexRequest } from './run';

self.onmessage = (e: MessageEvent<{ id: number; req: RegexRequest }>) => {
  self.postMessage({ id: e.data.id, result: runRegex(e.data.req) });
};
