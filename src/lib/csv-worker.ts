import { createEffect, createSignal, onCleanup, onMount } from 'solid-js';
import { createWorkerRunner, type Outcome } from '@core/markdown/runner';
import type { CsvJob, CsvResult } from '@core/csv/jobs';

/**
 * The CSV text tools' one way into their worker (core/csv/jobs).
 *
 * Each job is the whole text plus options, and nothing is kept between jobs,
 * so a newer job simply replaces one still running: typing stays smooth on a
 * 5 MB file. The time limit is a backstop, not an expected path, because the
 * reader is linear; a job that hits it has gone wrong in a way waiting will
 * not fix.
 */

export const CSV_TIME_LIMIT_MS = 60_000;

/** What a CSV text tool says in a browser without workers. */
export const NO_WORKERS =
  'This browser cannot run background workers. This tool reads the CSV in one, so a large file does not ' +
  'freeze the page. A current Chrome, Firefox, Safari or Edge has workers.';

const STOPPED =
  'The background worker that reads the CSV stopped before it finished. The usual cause is the browser running ' +
  'out of memory on a very large file, or the page failing to load the worker. Reload the page and try again; ' +
  'if it keeps happening, split the file into smaller parts.';

const TIMEOUT = 'This CSV took more than a minute to read and was stopped, so the page would not freeze. Split the file and run it in parts.';

function csvRunner() {
  const runner = createWorkerRunner<CsvJob, CsvResult>(
    () => new Worker(new URL('../core/csv/csv.worker.ts', import.meta.url), { type: 'module' }),
    CSV_TIME_LIMIT_MS,
  );
  return {
    /** The job's result, or null when a newer job replaced it. */
    async run(job: CsvJob): Promise<CsvResult | null> {
      let o: Outcome<CsvResult>;
      try {
        o = await runner.run(job);
      } catch {
        // new Worker() itself threw: blocked by policy, or no module workers.
        return { ok: false, error: STOPPED };
      }
      if (o.status === 'superseded') return null;
      if (o.status === 'timeout') return { ok: false, error: TIMEOUT };
      if (o.status === 'error') return { ok: false, error: STOPPED };
      return o.result;
    },
    dispose: runner.dispose,
  };
}

/**
 * Runs `job` whenever it changes, after a short pause in typing. A null job
 * (empty input) clears the result. Call only where workers are supported.
 */
export function useCsvJob(job: () => CsvJob | null, delayMs = 200) {
  const [result, setResult] = createSignal<CsvResult | null>(null);
  const [busy, setBusy] = createSignal(false);
  const [ready, setReady] = createSignal(false);
  let runner: ReturnType<typeof csvRunner> | null = null;
  let timer: ReturnType<typeof setTimeout> | undefined;
  // A run that finishes after its input was cleared or changed must not land.
  let latest = 0;

  onMount(() => {
    runner = csvRunner();
    setReady(true);
  });
  onCleanup(() => {
    clearTimeout(timer);
    runner?.dispose();
    runner = null;
  });

  createEffect(() => {
    const j = job();
    if (!ready()) return;
    clearTimeout(timer);
    const run = ++latest;
    if (!j) {
      setResult(null);
      setBusy(false);
      return;
    }
    setBusy(true);
    timer = setTimeout(async () => {
      const r = await runner?.run(j);
      if (!r || run !== latest) return;
      setResult(() => r);
      setBusy(false);
    }, delayMs);
  });

  return { result, busy };
}
