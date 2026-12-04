/**
 * One job, one worker: start it, send one request, get one answer, terminate.
 *
 * The design tools each do one heavy thing per click (simulate a palette over
 * a photo, paint a 4K PNG), so a pool would only add state. A fresh worker per
 * job also makes cancelling real: terminate() stops the work mid-loop, which a
 * flag checked between messages cannot.
 *
 * Without workers the job runs here through `fallback`, the same pure function
 * the worker wraps, so the tool still works and only the page's smoothness
 * suffers. Callers say so through their capability declaration.
 */

export interface WorkerLike {
  postMessage(data: unknown, transfer?: Transferable[]): void;
  terminate(): void;
  onmessage: ((e: MessageEvent) => void) | null;
  onerror: ((e: ErrorEvent) => void) | null;
}

type Reply<T> = { ok: true; value: T } | { ok: false; error: string };

export function runOnce<Req, Res>(
  make: (() => WorkerLike) | null,
  request: Req,
  options: { transfer?: Transferable[]; signal?: AbortSignal; fallback?: (r: Req) => Res | Promise<Res> } = {},
): Promise<Res> {
  if (!make) {
    if (!options.fallback) return Promise.reject(new Error('This browser cannot run background work.'));
    return Promise.resolve().then(() => options.fallback!(request));
  }
  return new Promise<Res>((resolve, reject) => {
    const w = make();
    const done = () => {
      w.terminate();
      options.signal?.removeEventListener('abort', abort);
    };
    const abort = () => {
      done();
      reject(new Error('Cancelled'));
    };
    if (options.signal?.aborted) return abort();
    options.signal?.addEventListener('abort', abort);
    w.onmessage = (e) => {
      done();
      const reply = e.data as Reply<Res>;
      if (reply.ok) resolve(reply.value);
      else reject(new Error(reply.error));
    };
    w.onerror = (e) => {
      done();
      reject(new Error(e.message || 'The background job failed.'));
    };
    w.postMessage(request, options.transfer ?? []);
  });
}

/** Inside a worker: answer each request with `job`, in the shape runOnce expects. */
export function serve<Req, Res>(job: (r: Req) => Res | Promise<Res>, transferOf?: (r: Res) => Transferable[]): void {
  const scope = self as unknown as {
    onmessage: ((e: MessageEvent) => void) | null;
    postMessage(data: unknown, transfer?: Transferable[]): void;
  };
  scope.onmessage = async (e) => {
    try {
      const value = await job(e.data as Req);
      scope.postMessage({ ok: true, value }, transferOf?.(value) ?? []);
    } catch (err) {
      scope.postMessage({ ok: false, error: err instanceof Error ? err.message : String(err) });
    }
  };
}

/** A worker factory when the browser has workers, else null so runOnce falls back. */
export function workerOrNull(make: () => Worker): (() => WorkerLike) | null {
  return typeof Worker === 'undefined' ? null : make;
}
