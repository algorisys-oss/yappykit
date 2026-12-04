import { createEffect, createSignal, onCleanup, onMount } from 'solid-js';
import { createWorkerRunner } from '@core/markdown/runner';
import type { JobResult, JobValues, MarkdownJob } from '@core/markdown/jobs';

/**
 * The Markdown tools' one way into the Markdown worker (core/markdown/jobs).
 *
 * Every job runs off the main thread with a time limit, because marked takes
 * seconds on some short hostile inputs and nothing but terminating its thread
 * stops it. Typing stays smooth: a new job replaces one still running.
 */

export const MARKDOWN_TIME_LIMIT_MS = 3000;

/** What a Markdown tool says in a browser without workers, where it cannot run safely. */
export const NO_WORKERS =
  'This browser cannot run background workers. This tool reads Markdown in one, so a document that would take ' +
  'minutes can be stopped without freezing the page. A current Chrome, Firefox, Safari or Edge has workers.';

const TIMEOUT =
  'This Markdown took more than 3 seconds to read and was stopped, so the page would not freeze. ' +
  'That usually means thousands of unclosed * or _ markers, or very deep nesting. Remove those and it will run.';

function markdownRunner() {
  const runner = createWorkerRunner<MarkdownJob, JobResult<unknown>>(
    () => new Worker(new URL('../core/markdown/markdown.worker.ts', import.meta.url), { type: 'module' }),
    MARKDOWN_TIME_LIMIT_MS,
  );
  return {
    /** The job's result, or null when a newer job replaced it. */
    async run<J extends MarkdownJob>(job: J): Promise<JobResult<JobValues[J['op']]> | null> {
      const o = await runner.run(job);
      if (o.status === 'superseded') return null;
      if (o.status === 'timeout') return { ok: false, error: TIMEOUT };
      if (o.status === 'error') return { ok: false, error: o.message };
      return o.result as JobResult<JobValues[J['op']]>;
    },
    dispose: runner.dispose,
  };
}

/**
 * Runs `job` whenever it changes, after a short pause in typing. A null job
 * (empty input) clears the result. Call only where workers are supported.
 */
export function useMarkdownJob<J extends MarkdownJob>(job: () => J | null, delayMs = 150) {
  const [result, setResult] = createSignal<JobResult<JobValues[J['op']]> | null>(null);
  const [busy, setBusy] = createSignal(false);
  let runner: ReturnType<typeof markdownRunner> | null = null;
  let timer: ReturnType<typeof setTimeout> | undefined;
  const [ready, setReady] = createSignal(false);

  onMount(() => {
    runner = markdownRunner();
    setReady(true);
  });
  onCleanup(() => {
    clearTimeout(timer);
    runner?.dispose();
  });

  createEffect(() => {
    const j = job();
    if (!ready()) return;
    clearTimeout(timer);
    if (!j) {
      setResult(null);
      setBusy(false);
      return;
    }
    setBusy(true);
    timer = setTimeout(async () => {
      const r = await runner!.run(j);
      if (!r) return;
      setResult(() => r);
      setBusy(false);
    }, delayMs);
  });

  return { result, busy };
}
