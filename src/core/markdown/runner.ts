/**
 * Runs jobs in a worker with a time limit.
 *
 * The same idea as core/regex/runner, without its regex types: JavaScript
 * cannot interrupt a running function, so a parse that would take minutes is
 * stopped by terminating its worker, and the next job gets a fresh one.
 */

export interface WorkerLike {
  onmessage: ((e: MessageEvent) => void) | null;
  onerror: ((e: ErrorEvent) => void) | null;
  postMessage(msg: unknown): void;
  terminate(): void;
}

export type Outcome<T> =
  | { status: 'done'; result: T }
  | { status: 'timeout' }
  | { status: 'superseded' }
  | { status: 'error'; message: string };

export function createWorkerRunner<Req, Res>(makeWorker: () => WorkerLike, timeoutMs: number) {
  let worker: WorkerLike | null = null;
  let nextId = 0;
  let pending: { id: number; resolve: (o: Outcome<Res>) => void; timer: ReturnType<typeof setTimeout> } | null = null;

  function kill() {
    worker?.terminate();
    worker = null;
  }

  function settle(o: Outcome<Res>) {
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
      const data = e.data as { id: number; result: Res };
      if (pending && data.id === pending.id) settle({ status: 'done', result: data.result });
    };
    w.onerror = (e: ErrorEvent) => {
      kill();
      settle({ status: 'error', message: e.message || 'The text could not be processed.' });
    };
    worker = w;
    return w;
  }

  return {
    run(req: Req): Promise<Outcome<Res>> {
      if (pending) {
        // The worker may still be stuck on the old text; a fresh one is cheaper than waiting.
        kill();
        settle({ status: 'superseded' });
      }
      const id = ++nextId;
      return new Promise<Outcome<Res>>((resolve) => {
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
