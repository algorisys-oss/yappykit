import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { createWorkerRunner, type WorkerLike } from './runner';

/** A stand-in worker that doubles numbers, or hangs like a runaway parse would. */
class FakeWorker implements WorkerLike {
  static made: FakeWorker[] = [];
  onmessage: ((e: MessageEvent) => void) | null = null;
  onerror: ((e: ErrorEvent) => void) | null = null;
  terminated = false;
  constructor(private hang: boolean) {
    FakeWorker.made.push(this);
  }
  postMessage(msg: { id: number; req: number }) {
    if (this.hang) return;
    queueMicrotask(() => this.onmessage?.({ data: { id: msg.id, result: msg.req * 2 } } as MessageEvent));
  }
  terminate() {
    this.terminated = true;
  }
}

beforeEach(() => {
  FakeWorker.made = [];
  vi.useFakeTimers();
});
afterEach(() => vi.useRealTimers());

describe('createWorkerRunner', () => {
  it('returns the worker’s answer', async () => {
    const runner = createWorkerRunner<number, number>(() => new FakeWorker(false), 500);
    expect(await runner.run(21)).toEqual({ status: 'done', result: 42 });
  });

  it('kills a worker that misses the deadline and uses a fresh one next time', async () => {
    let hang = true;
    const runner = createWorkerRunner<number, number>(() => new FakeWorker(hang), 500);
    const slow = runner.run(1);
    vi.advanceTimersByTime(500);
    expect(await slow).toEqual({ status: 'timeout' });
    expect(FakeWorker.made[0]!.terminated).toBe(true);
    hang = false;
    expect(await runner.run(2)).toEqual({ status: 'done', result: 4 });
    expect(FakeWorker.made).toHaveLength(2);
  });

  it('drops a run that a newer one replaced', async () => {
    const runner = createWorkerRunner<number, number>(() => new FakeWorker(true), 500);
    const first = runner.run(1);
    void runner.run(2);
    expect(await first).toEqual({ status: 'superseded' });
  });

  it('reports a worker that crashed', async () => {
    const runner = createWorkerRunner<number, number>(() => {
      const w = new FakeWorker(true);
      queueMicrotask(() => w.onerror?.({ message: 'boom' } as ErrorEvent));
      return w;
    }, 500);
    expect(await runner.run(1)).toEqual({ status: 'error', message: 'boom' });
  });
});
