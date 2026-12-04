import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { createScanRunner, type WorkerLike } from './scan-runner';
import { runScan, type ScanRequest } from './scan';

/** A stand-in worker: answers like the real one, or hangs like a runaway pattern would. */
class FakeWorker implements WorkerLike {
  static made: FakeWorker[] = [];
  onmessage: ((e: MessageEvent) => void) | null = null;
  onerror: ((e: ErrorEvent) => void) | null = null;
  terminated = false;
  constructor(private hang: boolean) {
    FakeWorker.made.push(this);
  }
  postMessage(msg: { id: number; req: ScanRequest }) {
    if (this.hang) return;
    queueMicrotask(() => this.onmessage?.({ data: { id: msg.id, result: runScan(msg.req) } } as MessageEvent));
  }
  terminate() {
    this.terminated = true;
  }
}

const req: ScanRequest = { job: 'extract', kind: 'emails', text: 'a@b.co a@b.co', dedupe: true };

beforeEach(() => {
  FakeWorker.made = [];
  vi.useFakeTimers();
});
afterEach(() => vi.useRealTimers());

describe('createScanRunner', () => {
  it('returns the worker’s answer', async () => {
    const runner = createScanRunner(() => new FakeWorker(false), 500);
    expect(await runner.run(req)).toEqual({
      status: 'done',
      result: { job: 'extract', items: ['a@b.co'], found: 2 },
    });
  });

  it('gives up on a scan that runs too long, kills its worker and starts a fresh one', async () => {
    let hang = true;
    const runner = createScanRunner(() => new FakeWorker(hang), 500);
    const pending = runner.run(req);
    await vi.advanceTimersByTimeAsync(500);
    expect(await pending).toEqual({ status: 'timeout' });
    expect(FakeWorker.made[0]!.terminated).toBe(true);

    hang = false;
    expect((await runner.run(req)).status).toBe('done');
    expect(FakeWorker.made).toHaveLength(2);
  });

  it('drops a scan that a newer one replaced, killing the worker if it was still busy', async () => {
    const runner = createScanRunner(() => new FakeWorker(FakeWorker.made.length === 0), 500);
    const first = runner.run(req);
    const second = runner.run(req);
    expect(await first).toEqual({ status: 'superseded' });
    expect((await second).status).toBe('done');
    expect(FakeWorker.made[0]!.terminated).toBe(true);
  });

  it('reports a worker that crashed', async () => {
    const runner = createScanRunner(() => {
      const w = new FakeWorker(true);
      w.postMessage = () => queueMicrotask(() => w.onerror?.({ message: 'boom' } as ErrorEvent));
      return w;
    }, 500);
    expect(await runner.run(req)).toEqual({ status: 'error', message: 'boom' });
  });
});
