import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { createRegexRunner, type WorkerLike } from './runner';
import { runRegex, type RegexRequest } from './run';

/** A stand-in worker: answers like the real one, or hangs like a runaway pattern would. */
class FakeWorker implements WorkerLike {
  static made: FakeWorker[] = [];
  onmessage: ((e: MessageEvent) => void) | null = null;
  onerror: ((e: ErrorEvent) => void) | null = null;
  terminated = false;
  constructor(private hang: boolean) {
    FakeWorker.made.push(this);
  }
  postMessage(msg: { id: number; req: RegexRequest }) {
    if (this.hang) return;
    queueMicrotask(() => this.onmessage?.({ data: { id: msg.id, result: runRegex(msg.req) } } as MessageEvent));
  }
  terminate() {
    this.terminated = true;
  }
}

const req: RegexRequest = { pattern: 'a', flags: 'g', text: 'aa', mode: 'match' };

beforeEach(() => {
  FakeWorker.made = [];
  vi.useFakeTimers();
});
afterEach(() => vi.useRealTimers());

describe('createRegexRunner', () => {
  it('returns the worker’s answer', async () => {
    const runner = createRegexRunner(() => new FakeWorker(false), 500);
    const out = await runner.run(req);
    expect(out.status).toBe('done');
    expect(out.status === 'done' && out.result.ok && out.result.count).toBe(2);
  });

  it('gives up on a pattern that runs too long, kills its worker and starts a fresh one', async () => {
    let hang = true;
    const runner = createRegexRunner(() => new FakeWorker(hang), 500);
    const pending = runner.run(req);
    await vi.advanceTimersByTimeAsync(500);
    expect(await pending).toEqual({ status: 'timeout' });
    expect(FakeWorker.made[0]!.terminated).toBe(true);

    hang = false;
    const next = await runner.run(req);
    expect(next.status).toBe('done');
    expect(FakeWorker.made).toHaveLength(2);
  });

  it('drops a run that a newer one replaced, killing the worker if it was still busy', async () => {
    const runner = createRegexRunner(() => new FakeWorker(FakeWorker.made.length === 0), 500);
    const first = runner.run(req);
    const second = runner.run(req);
    expect(await first).toEqual({ status: 'superseded' });
    expect((await second).status).toBe('done');
    expect(FakeWorker.made[0]!.terminated).toBe(true);
  });

  it('reports a worker that crashed', async () => {
    const runner = createRegexRunner(() => {
      const w = new FakeWorker(true);
      w.postMessage = () => queueMicrotask(() => w.onerror?.({ message: 'boom' } as ErrorEvent));
      return w;
    }, 500);
    expect(await runner.run(req)).toEqual({ status: 'error', message: 'boom' });
  });
});
