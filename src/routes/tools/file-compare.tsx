import { createSignal, onCleanup, Show } from 'solid-js';
import ToolHero from '../../components/ToolHero';
import { Gate } from '../../components/GenerateTool';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import type { Comparison } from '@core/files/compare';
import type { FileCompareMessage, FileCompareRequest } from '@core/files/compare.worker';
import { formatBytes } from '@core/files/sizes';
import { Preview } from '../previews/file-compare';
import copy from '../../catalogue/file-compare/copy';

const n = (v: number) => v.toLocaleString('en');
const hex = (b: number | null) => (b === null ? 'end of file' : `0x${b.toString(16).toUpperCase().padStart(2, '0')}`);
const bytes = (v: number) => `${n(v)} ${v === 1 ? 'byte' : 'bytes'}`;

type Done = { comparison: Comparison; hashA: string | null; hashB: string | null; text: boolean };

/**
 * File Compare (English only; see src/catalogue). Both files are read side by
 * side in a worker (core/files/compare.worker) until the first difference, then
 * hashed; only the answer comes back to the page.
 */
export default function Tool() {
  useSeo('file-compare', copy);
  const [a, setA] = createSignal<File | null>(null);
  const [b, setB] = createSignal<File | null>(null);
  const [progress, setProgress] = createSignal<number | null>(null);
  const [result, setResult] = createSignal<Done | null>(null);
  const [error, setError] = createSignal('');

  let worker: Worker | null = null;
  const stop = () => {
    worker?.terminate();
    worker = null;
  };
  onCleanup(stop);

  function compare() {
    stop();
    setResult(null);
    setError('');
    const fa = a();
    const fb = b();
    if (!fa || !fb) return setProgress(null);
    setProgress(0);
    const w = new Worker(new URL('../../core/files/compare.worker.ts', import.meta.url), { type: 'module' });
    worker = w;
    w.onmessage = (e: MessageEvent<FileCompareMessage>) => {
      if (worker !== w) return;
      const m = e.data;
      if (m.type === 'progress') return setProgress(m.fraction);
      if (m.type === 'done') setResult(m);
      else setError(m.message);
      setProgress(null);
      stop();
    };
    w.onerror = () => {
      if (worker !== w) return;
      setError('These files could not be compared in this browser.');
      setProgress(null);
      stop();
    };
    w.postMessage({ a: fa, b: fb } satisfies FileCompareRequest);
  }

  const input =
    'box-border block w-full cursor-pointer rounded border border-border bg-bg p-2 text-sm text-fg file:me-3 file:cursor-pointer file:rounded file:border-0 file:bg-accent file:px-3 file:py-1.5 file:text-accent-fg';

  const picker = (id: string, label: string, set: (f: File | null) => void, file: () => File | null) => (
    <div>
      <label class="mb-2 block text-sm font-medium" for={id}>
        {label}
      </label>
      <input
        id={id}
        type="file"
        onChange={(e) => {
          set(e.currentTarget.files?.[0] ?? null);
          compare();
        }}
        class={input}
      />
      <Show when={file()}>
        {(f) => (
          <p class="mt-1 text-xs text-muted">
            <span class="break-all text-fg">{f().name}</span> · {bytes(f().size)}
          </p>
        )}
      </Show>
    </div>
  );

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="file-compare" preview={Preview}>
        {copy.heroNote}
      </ToolHero>
      <Gate tool="file-compare">
        <div class="mt-8 space-y-6">
          <div class="grid gap-4 rounded border border-border bg-surface p-4 sm:grid-cols-2">
            {picker('file-compare-a', 'First file', setA, a)}
            {picker('file-compare-b', 'Second file', setB, b)}
          </div>
          <p class="text-xs text-muted">Both files are read on this device and never uploaded. Any size works for the byte comparison.</p>

          <Show when={progress() !== null}>
            <div>
              <div
                class="h-2 overflow-hidden rounded bg-surface"
                role="progressbar"
                aria-label="Comparing the files"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={Math.round((progress() ?? 0) * 100)}
              >
                <div class="h-full bg-accent transition-[width]" style={{ width: `${(progress() ?? 0) * 100}%` }} />
              </div>
              <p class="mt-1 text-xs text-muted" role="status">
                Comparing… {Math.round((progress() ?? 0) * 100)}%
              </p>
            </div>
          </Show>

          <Show when={error()}>
            <p class="rounded border border-danger bg-danger-soft p-3 text-sm text-fg" role="alert">
              {error()}
            </p>
          </Show>

          <Show when={result()}>
            {(r) => {
              const c = () => r().comparison;
              return (
                <section class="space-y-4">
                  <div
                    class={`rounded border p-3 text-sm text-fg ${c().identical ? 'border-success bg-success-soft' : 'border-danger bg-danger-soft'}`}
                    role="status"
                  >
                    <p class="m-0 font-semibold">
                      {c().identical ? 'Identical: the two files are the same, byte for byte.' : 'Different: these files are not the same.'}
                    </p>
                    <Show when={!c().identical}>
                      <p class="mb-0 mt-1">
                        First difference at offset {n(c().firstDiff!)} (byte {n(c().firstDiff! + 1)} counting from 1): {hex(c().byteA)} in the first
                        file, {hex(c().byteB)} in the second.
                        <Show when={r().text}> That is on line {n(c().line!)}.</Show>
                      </p>
                    </Show>
                  </div>

                  <dl class="m-0 grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-sm">
                    <dt class="text-muted">First file</dt>
                    <dd class="m-0">
                      {bytes(c().sizeA)} ({formatBytes(c().sizeA)})
                    </dd>
                    <dt class="text-muted">Second file</dt>
                    <dd class="m-0">
                      {bytes(c().sizeB)} ({formatBytes(c().sizeB)})
                      <Show when={c().sizeA !== c().sizeB}>
                        <span class="text-muted"> · {bytes(Math.abs(c().sizeA - c().sizeB))} {c().sizeB > c().sizeA ? 'longer' : 'shorter'}</span>
                      </Show>
                    </dd>
                    <dt class="text-muted">SHA-256, first</dt>
                    <dd class="m-0 break-all font-mono text-xs">{r().hashA ?? 'Too big to hash in this browser'}</dd>
                    <dt class="text-muted">SHA-256, second</dt>
                    <dd class="m-0 break-all font-mono text-xs">{r().hashB ?? 'Too big to hash in this browser'}</dd>
                  </dl>

                  <Show when={r().text && !c().identical}>
                    <p class="text-sm text-fg">
                      Both files look like text. To see which lines changed, paste them into the{' '}
                      <a class="text-accent underline" href="/diff-checker">
                        Diff Checker
                      </a>
                      .
                    </p>
                  </Show>
                </section>
              );
            }}
          </Show>
        </div>
      </Gate>
      <ToolContent route="file-compare" copy={copy} />
    </main>
  );
}
