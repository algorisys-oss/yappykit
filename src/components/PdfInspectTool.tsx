import { createSignal, For, onCleanup, Show, type JSX } from 'solid-js';
import { A } from '@solidjs/router';
import ToolHero from './ToolHero';
import ToolContent from '../routes/tool-content';
import { useSeo } from '../lib/seo';
import { usePasteFiles, isPdf } from '../lib/paste';
import { pathFor, type AnyToolKey } from '../i18n/routes';
import { runOnce, workerOrNull } from '@core/workers/once';
import { ENCRYPTED, UNREADABLE, type InspectReply, type InspectRequest } from '@core/pdf/inspect/protocol';
import type { PdfReport } from '@core/pdf/inspect/inspect';
import { formatBytes } from '@core/pdf/inspect/format';
import type { ToolCopy } from '../catalogue/types';

/**
 * The shell every PDF inspector page shares: pick, drop or paste one PDF, read
 * it in a worker, and hand the result to the page to show.
 *
 * Picking a file IS the action. None of these tools has a setting that has to
 * be chosen before the answer exists, so there is no Start button to press.
 */

const makeWorker = workerOrNull(
  () => new Worker(new URL('../core/pdf/inspect/inspect.worker.ts', import.meta.url), { type: 'module' }),
);

/** One job in the inspector worker. Without workers it runs here, loaded only then. */
export function runInspectJob(request: InspectRequest, signal?: AbortSignal): Promise<InspectReply> {
  return runOnce<InspectRequest, InspectReply>(makeWorker, request, {
    signal,
    fallback: async (r) => (await import('@core/pdf/inspect/jobs')).handle(r),
  });
}

/** The full report, encrypted files included (they come back with `encrypted: true`). */
export async function readReport(file: File, signal?: AbortSignal): Promise<PdfReport> {
  const bytes = new Uint8Array(await file.arrayBuffer());
  const reply = await runInspectJob({ job: 'inspect', bytes }, signal);
  if (reply.job !== 'inspect') throw new Error('Unexpected reply');
  return reply.report;
}

/** The report of a file this page can read in full; a locked file is refused with the password message. */
export async function openReport(file: File, signal?: AbortSignal): Promise<PdfReport> {
  const report = await readReport(file, signal);
  if (report.encrypted) throw new Error(ENCRYPTED);
  return report;
}

export function downloadBytes(bytes: Uint8Array | Blob, name: string, type = 'application/pdf') {
  const blob = bytes instanceof Blob ? bytes : new Blob([bytes as BlobPart], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/** report.pdf becomes report-<suffix>.pdf. */
export const outName = (file: File, suffix: string) => `${file.name.replace(/\.pdf$/i, '')}-${suffix}.pdf`;

/** The password message, for a page that finds a locked file in a report it already has. */
export function LockedNote() {
  return (
    <p class="rounded border border-warning bg-warning-soft p-3 text-sm text-fg" role="alert">
      This PDF is locked with a password, so its contents are scrambled and cannot be read here. Remove the password first,
      then try again.{' '}
      <A href={pathFor('pdf-password', 'en')} class="text-accent underline">
        Open the password tool
      </A>
    </p>
  );
}

export interface Fact {
  label: string;
  value: JSX.Element;
}

/** Label and value rows, the way every inspector page lays out what it read. */
export function FactTable(props: { title?: string; rows: Fact[] }) {
  return (
    <section>
      <Show when={props.title}>
        <h2 class="mb-2 text-sm font-semibold text-fg">{props.title}</h2>
      </Show>
      <div class="overflow-hidden rounded border border-border">
        <table class="w-full text-sm">
          <tbody>
            <For each={props.rows}>
              {(r) => (
                <tr class="border-b border-border last:border-0">
                  <th scope="row" class="w-2/5 bg-surface px-3 py-2 text-left align-top font-medium text-muted">
                    {r.label}
                  </th>
                  <td class="break-words px-3 py-2 text-fg [overflow-wrap:anywhere]">{r.value}</td>
                </tr>
              )}
            </For>
          </tbody>
        </table>
      </div>
    </section>
  );
}

export interface PdfInspectToolProps<T> {
  tool: AnyToolKey;
  copy: ToolCopy;
  preview: () => JSX.Element;
  run: (file: File, signal: AbortSignal) => Promise<T>;
  children: (result: T, file: File) => JSX.Element;
  busyText?: string;
  /** For a readable file the job still could not finish, such as a form pdf-lib cannot draw. */
  failedText?: string;
}

export default function PdfInspectTool<T>(props: PdfInspectToolProps<T>) {
  useSeo(props.tool, props.copy);
  const [file, setFile] = createSignal<File | null>(null);
  const [result, setResult] = createSignal<{ value: T } | null>(null);
  const [busy, setBusy] = createSignal(false);
  const [error, setError] = createSignal<'locked' | 'failed' | 'job' | null>(null);
  const [dragging, setDragging] = createSignal(false);

  let current: AbortController | null = null;
  onCleanup(() => current?.abort());

  async function accept(f: File) {
    current?.abort();
    const controller = new AbortController();
    current = controller;
    setFile(f);
    setResult(null);
    setError(null);
    setBusy(true);
    try {
      const value = await props.run(f, controller.signal);
      if (!controller.signal.aborted) setResult({ value });
    } catch (err) {
      if (controller.signal.aborted) return;
      const said = err instanceof Error ? err.message : '';
      setError(said === ENCRYPTED ? 'locked' : said === UNREADABLE || !props.failedText ? 'failed' : 'job');
    } finally {
      if (current === controller) setBusy(false);
    }
  }
  usePasteFiles(isPdf, (files) => void accept(files[0]!));

  const id = `${props.tool}-file`;

  return (
    <main
      class="mx-auto max-w-2xl px-6 py-12"
      onDragOver={(e) => {
        if (!e.dataTransfer?.types.includes('Files')) return;
        e.preventDefault();
        setDragging(true);
      }}
      onDragLeave={(e) => {
        if (e.relatedTarget === null) setDragging(false);
      }}
      onDrop={(e) => {
        const f = e.dataTransfer?.files[0];
        setDragging(false);
        if (!f) return;
        e.preventDefault();
        void accept(f);
      }}
    >
      <ToolHero title={props.copy.heroTitle} tool={props.tool} preview={props.preview}>
        {props.copy.heroNote}
      </ToolHero>

      <div class="mt-8 space-y-6">
        <div class={`rounded border border-dashed p-4 ${dragging() ? 'border-accent bg-accent-soft' : 'border-border bg-surface'}`}>
          <label class="mb-2 block text-sm font-medium" for={id}>
            Choose a PDF
          </label>
          <input
            id={id}
            type="file"
            accept="application/pdf,.pdf"
            onChange={(e) => {
              const f = e.currentTarget.files?.[0];
              e.currentTarget.value = '';
              if (f) void accept(f);
            }}
            class="box-border block w-full cursor-pointer rounded border border-border bg-bg p-2 text-sm text-fg file:me-3 file:cursor-pointer file:rounded file:border-0 file:bg-accent file:px-3 file:py-1.5 file:text-accent-fg"
          />
          <p class="mt-2 text-xs text-muted">Or drop a PDF anywhere on this page, or paste one. It is read on this device and never uploaded.</p>
        </div>

        <Show when={file()}>
          {(f) => (
            <p class="text-sm text-muted">
              <span class="break-all font-medium text-fg">{f().name}</span> · {formatBytes(f().size)}
            </p>
          )}
        </Show>

        <Show when={busy()}>
          <p class="text-sm text-muted" role="status">
            {props.busyText ?? 'Reading the PDF…'}
          </p>
        </Show>

        <Show when={error() === 'locked'}>
          <LockedNote />
        </Show>
        <Show when={error() === 'failed'}>
          <p class="rounded border border-danger bg-danger-soft p-3 text-sm text-fg" role="alert">
            This file could not be read as a PDF. It may be damaged, or not a PDF at all.
          </p>
        </Show>

        <Show when={error() === 'job'}>
          <p class="rounded border border-danger bg-danger-soft p-3 text-sm text-fg" role="alert">
            {props.failedText}
          </p>
        </Show>

        <Show when={result()} keyed>
          {(r) => props.children(r.value, file()!)}
        </Show>
      </div>
      <ToolContent route={props.tool} copy={props.copy} />
    </main>
  );
}
