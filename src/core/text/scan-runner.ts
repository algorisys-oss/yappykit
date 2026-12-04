/**
 * Runs text scans in a worker with a time limit: the same contract as
 * core/regex/runner, for ScanRequest instead of a regex. A scan that misses
 * the deadline has its worker terminated and replaced, so the tab never
 * freezes and the visitor is told the text was too much.
 */
import type { ScanRequest, ScanResult } from './scan';

export interface WorkerLike {
  onmessage: ((e: MessageEvent) => void) | null;
  onerror: ((e: ErrorEvent) => void) | null;
  postMessage(msg: unknown): void;
  terminate(): void;
}

export type ScanOutcome =
  | { status: 'done'; result: ScanResult }
  | { status: 'timeout' }
  | { status: 'superseded' }
  | { status: 'error'; message: string };

export function createScanRunner(makeWorker: () => WorkerLike, timeoutMs: number) {
  let worker: WorkerLike | null = null;
  let nextId = 0;
  let pending: { id: number; resolve: (o: ScanOutcome) => void; timer: ReturnType<typeof setTimeout> } | null = null;

  function kill() {
    worker?.terminate();
    worker = null;
  }

  function settle(o: ScanOutcome) {
    if (!pending) return;
    clearTimeout(pending.timer);
    const { resolve } = pending;
    pending = null;
    resolve(o);
  }

  function ensure(): WorkerLike {
    if (worker) return worker;
    const w = makeWorker();
    w.onmessage = (e: MessageEvent) => {
      const data = e.data as { id: number; result: ScanResult };
      if (pending && data.id === pending.id) settle({ status: 'done', result: data.result });
    };
    w.onerror = (e: ErrorEvent) => {
      kill();
      settle({ status: 'error', message: e.message || 'The text could not be scanned.' });
    };
    worker = w;
    return w;
  }

  return {
    run(req: ScanRequest): Promise<ScanOutcome> {
      if (pending) {
        // The worker may still be busy on the old text; a fresh one is cheaper than waiting.
        kill();
        settle({ status: 'superseded' });
      }
      const id = ++nextId;
      return new Promise<ScanOutcome>((resolve) => {
        const timer = setTimeout(() => {
          kill();
          settle({ status: 'timeout' });
        }, timeoutMs);
        pending = { id, resolve, timer };
        ensure().postMessage({ id, req });
      });
    },
    dispose() {
      kill();
      settle({ status: 'superseded' });
    },
  };
}
