import { describe, it, expect } from 'vitest';
import { runOnce, type WorkerLike } from './once';

/** A stand-in that answers like a worker built with serve(). */
function fake(answer: (data: unknown) => unknown, fail = false): WorkerLike & { terminated: boolean } {
  const w = {
    terminated: false,
    onmessage: null as ((e: MessageEvent) => void) | null,
    onerror: null as ((e: ErrorEvent) => void) | null,
    postMessage(data: unknown) {
      queueMicrotask(() => {
        if (fail) w.onmessage?.({ data: { ok: false, error: 'bad input' } } as MessageEvent);
        else w.onmessage?.({ data: { ok: true, value: answer(data) } } as MessageEvent);
      });
    },
    terminate() {
      w.terminated = true;
    },
  };
  return w;
}

describe('runOnce', () => {
  it('sends one request, resolves with the answer and frees the worker', async () => {
    const w = fake((d) => (d as number) * 2);
    await expect(runOnce(() => w, 21)).resolves.toBe(42);
    expect(w.terminated).toBe(true);
  });

  it('rejects with the worker’s own message when the job fails', async () => {
    const w = fake(() => 0, true);
    await expect(runOnce(() => w, 1)).rejects.toThrow('bad input');
    expect(w.terminated).toBe(true);
  });

  it('runs the job on this thread when workers are unavailable', async () => {
    await expect(runOnce(null, 5, { fallback: (n: number) => n + 1 })).resolves.toBe(6);
  });

  it('stops the worker when the caller gives up', async () => {
    const w = fake((d) => d);
    w.postMessage = () => {};
    const ctrl = new AbortController();
    const p = runOnce(() => w, 1, { signal: ctrl.signal });
    ctrl.abort();
    await expect(p).rejects.toThrow(/cancel/i);
    expect(w.terminated).toBe(true);
  });
});
