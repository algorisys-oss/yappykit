import { createEffect, createSignal, on, onCleanup, onMount, Show, type Accessor, type JSX } from 'solid-js';
import { detectCapabilities, evaluate } from '@core/capability';
import { capabilitiesFor } from '../lib/tool-capabilities';
import { MAX_SCAN_CHARS, type ScanRequest, type ScanResult } from '@core/text/scan';
import { createScanRunner } from '@core/text/scan-runner';
import type { AnyToolKey } from '../i18n/routes';

/**
 * The plumbing shared by the text tools whose scan runs in
 * core/text/scan.worker.ts (the extractors, the duplicate-word and the
 * repeated-phrase finders): a worker started on mount, a short pause after
 * typing, a time limit, and the honest messages when a scan cannot finish.
 */

const TIME_LIMIT_MS = 10_000;

export type ScanDone = Exclude<ScanResult, { job: 'too-long' }>;

export type ScanView =
  | { kind: 'idle' }
  | { kind: 'running' }
  | { kind: 'done'; result: ScanDone }
  | { kind: 'error'; message: string };

export const n = (x: number) => x.toLocaleString('en');

/** Runs `request()` in the scan worker whenever it changes. A null request means nothing to scan. */
export function createScan(request: Accessor<ScanRequest | null>): Accessor<ScanView> {
  const [view, setView] = createSignal<ScanView>({ kind: 'idle' });
  let runner: ReturnType<typeof createScanRunner> | null = null;

  async function run() {
    const req = request();
    if (!runner || !req) {
      setView({ kind: 'idle' });
      return;
    }
    setView({ kind: 'running' });
    const outcome = await runner.run(req);
    if (outcome.status === 'superseded') return;
    if (outcome.status === 'timeout') {
      setView({
        kind: 'error',
        message: `This text took more than ${TIME_LIMIT_MS / 1000} seconds to scan and was stopped. That usually means a very long stretch with no spaces, such as an embedded image or a minified file. Remove that part and try again.`,
      });
      return;
    }
    if (outcome.status === 'error') {
      setView({ kind: 'error', message: outcome.message });
      return;
    }
    const r = outcome.result;
    if (r.job === 'too-long') {
      setView({
        kind: 'error',
        message: `This text is ${n(r.chars)} characters long. The scan stops at ${n(MAX_SCAN_CHARS)} characters, about 300 pages, so the page stays responsive. Split the text and scan it in parts.`,
      });
      return;
    }
    setView({ kind: 'done', result: r });
  }

  onMount(() => {
    runner = createScanRunner(
      () => new Worker(new URL('../core/text/scan.worker.ts', import.meta.url), { type: 'module' }),
      TIME_LIMIT_MS,
    );
    void run();
  });
  onCleanup(() => runner?.dispose());

  // A short pause after typing, so each keystroke does not start a scan of its own.
  let timer: ReturnType<typeof setTimeout> | undefined;
  createEffect(
    on(request, () => {
      clearTimeout(timer);
      timer = setTimeout(() => void run(), 150);
    }, { defer: true }),
  );
  onCleanup(() => clearTimeout(timer));

  return view;
}

/** Shows the tool only where workers exist; the scan never runs on the main thread. */
export function ScanGate(props: { tool: AnyToolKey; children: JSX.Element }) {
  const supported = evaluate(capabilitiesFor(props.tool), detectCapabilities()).supported;
  return (
    <Show
      when={supported}
      fallback={
        <p class="mt-8 rounded border border-danger bg-danger-soft p-3 text-sm text-fg" role="alert">
          This browser cannot run background workers. The scan runs in one so that a huge or unusual paste can be
          stopped without freezing the page, and without one it does not run at all. A current Chrome, Firefox,
          Safari or Edge has workers.
        </p>
      }
    >
      {props.children}
    </Show>
  );
}

/** The error box for a scan that could not finish. */
export function ScanError(props: { view: ScanView }) {
  return (
    <Show when={props.view.kind === 'error' && props.view}>
      {(v) => (
        <p class="rounded border border-danger bg-danger-soft p-3 text-sm text-fg" role="alert">
          {(v() as { message: string }).message}
        </p>
      )}
    </Show>
  );
}

export async function copyText(text: string, setCopied: (v: boolean) => void) {
  await navigator.clipboard.writeText(text);
  setCopied(true);
  setTimeout(() => setCopied(false), 1500);
}

export function downloadText(text: string, name: string) {
  const url = URL.createObjectURL(new Blob([text], { type: 'text/plain;charset=utf-8' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export const textareaClass = 'h-48 box-border w-full rounded border border-border bg-surface p-3 text-sm text-fg';
export const secondaryButton =
  'inline-flex items-center rounded border border-border bg-transparent px-4 py-2 text-sm font-medium text-fg transition hover:border-accent disabled:cursor-not-allowed disabled:opacity-50';
