/**
 * Runs regexes in a worker with a time limit.
 *
 * A regular expression can take exponential time on the wrong input (the
 * classic is (a+)+$ against "aaaa…b"), and JavaScript cannot interrupt a
 * running RegExp. Only killing the thread it runs on stops it, so every run
 * goes to a worker, and a worker that misses the deadline is terminated and
 * replaced. The tab never freezes; the visitor is told the pattern was too slow.
 */
import type { RegexRequest, RegexResult } from './run';

export interface WorkerLike {
  onmessage: ((e: MessageEvent) => void) | null;
  onerror: ((e: ErrorEvent) => void) | null;
  postMessage(msg: unknown): void;
  terminate(): void;
}

export type RunOutcome =
  | { status: 'done'; result: RegexResult }
  | { status: 'timeout' }
  | { status: 'superseded' }
  | { status: 'error'; message: string };

export function createRegexRunner(makeWorker: () => WorkerLike, timeoutMs = 1000) {
  let worker: WorkerLike | null = null;
  let nextId = 0;
  let pending: { id: number; resolve: (o: RunOutcome) => void; timer: ReturnType<typeof setTimeout> } | null = null;

  function kill() {
    worker?.terminate();
    worker = null;
  }

  function settle(o: RunOutcome) {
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
      const data = e.data as { id: number; result: RegexResult };
      if (pending && data.id === pending.id) settle({ status: 'done', result: data.result });
    };
    w.onerror = (e: ErrorEvent) => {
      kill();
      settle({ status: 'error', message: e.message || 'The pattern could not be run.' });
    };
    worker = w;
    return w;
  }

  return {
    run(req: RegexRequest): Promise<RunOutcome> {
      if (pending) {
        // The worker may be stuck on the old pattern; a fresh one is cheaper than waiting.
        kill();
        settle({ status: 'superseded' });
      }
      const id = ++nextId;
      return new Promise<RunOutcome>((resolve) => {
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
