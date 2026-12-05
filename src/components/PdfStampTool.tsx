/**
 * The shared page of the PDF stamping and page-layout tools (page numbers,
 * Bates, header and footer, date, watermark, margins, resize, crop, n-up,
 * booklet): pick, paste or drop a PDF, set the tool's few controls, watch the
 * real result on a live preview, download it.
 *
 * HOW A TOOL PAGE USES IT
 *
 * The page keeps its own control state in signals and hands the shell two
 * functions of the opened document: the controls to show, and the job those
 * controls describe (or a sentence saying what is wrong with them).
 *
 *   <PdfStampTool
 *     tool="pdf-page-numbers" copy={copy} preview={Preview}
 *     suffix="page-numbers"                  // report.pdf -> report-page-numbers.pdf
 *     controls={(doc) => <>...</>}
 *     job={(doc) => ({ kind: 'page-numbers', ... })}
 *     texts={() => [prefix()]}               // checked for characters Helvetica lacks
 *     summary={(doc) => 'Numbers run from 1 to 4.'}
 *   />
 *
 * WHAT THE SHELL DOES
 *
 * Reading and every change to the PDF run in stamp.worker.ts (pdf-lib), with
 * this thread as the fallback where there are no workers. The preview asks the
 * worker for one output page only, a short moment after the last change, and
 * pdf.js draws it: what shows is the file, not a sketch of it. With
 * `original`, the preview shows the source page instead and `overlay` draws on
 * it in points, which is how the crop tool lets the visitor drag a box.
 */
import { createEffect, createSignal, For, on, onCleanup, Show, untrack, type JSX } from 'solid-js';
import { Button } from '../lib/zen';
import ToolHero from './ToolHero';
import ToolContent from '../routes/tool-content';
import { download } from './DesignControls';
import { useSeo } from '../lib/seo';
import { useI18n } from '../i18n/runtime';
import { usePasteFiles, isPdf } from '../lib/paste';
import type { AnyToolKey } from '../i18n/routes';
import type { ToolCopy } from '../catalogue/types';
import { runOnce, workerOrNull } from '@core/workers/once';
import { unprintable } from '@core/business-doc/encode';
import { outputPageCount } from '@core/pdf/stamp/layout';
import { POSITIONS } from '@core/pdf/stamp/labels';
import type { Position } from '@core/pdf/stamp/geometry';
import type { DocInfo, JobResult, StampJob, StampReply, StampRequest } from '@core/pdf/stamp/ops';

/** The opened document, as the page's controls see it. */
export type OpenDoc = DocInfo & { name: string };

interface OpenSource {
  size: number;
  bytes: Uint8Array;
  info: OpenDoc;
}

export interface PdfStampToolProps {
  tool: AnyToolKey;
  copy: ToolCopy;
  preview: () => JSX.Element;
  /** Added to the file name: report.pdf becomes report-<suffix>.pdf. */
  suffix: string;
  controls: (doc: OpenDoc) => JSX.Element;
  /** The job the controls describe, or a sentence saying what to fix. */
  job: (doc: OpenDoc) => StampJob | string;
  /** Text the PDF will print, checked for characters its font cannot draw. */
  texts?: () => string[];
  /** One line of plain fact about the result, under the controls. */
  summary?: (doc: OpenDoc) => string | null;
  /** What one output page is called in the preview picker. */
  unit?: 'page' | 'sheet' | 'side';
  /** Preview the source page rather than the result. */
  original?: boolean;
  /** Drawn over the preview, given the previewed page's displayed size in points. */
  overlay?: (page: { width: number; height: number; index: number }) => JSX.Element;
  /** The output is built from new sheets, so links and form fields do not come along. */
  relayout?: boolean;
  note?: JSX.Element;
}

const UI = {
  pick: 'Choose a PDF',
  reading: 'Reading the PDF…',
  password:
    'This PDF is locked with a password. Remove the password first with Password-protect a PDF, then try again.',
  unreadable: 'This file could not be read as a PDF. It may be damaged, or not a PDF at all.',
  failed: 'The PDF could not be made.',
};

const kb = (n: number) => (n < 1024 * 1024 ? `${(n / 1024).toFixed(1)} KB` : `${(n / 1024 / 1024).toFixed(2)} MB`);
const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`;

/** Wait this long after the last change before re-making the preview page. */
const SETTLE_MS = 250;
const PREVIEW_CSS_WIDTH = 560;

function call(req: StampRequest, signal?: AbortSignal): Promise<StampReply> {
  const make = workerOrNull(() => new Worker(new URL('../core/pdf/stamp/stamp.worker.ts', import.meta.url), { type: 'module' }));
  // The worker gets its own copy, transferred, so the page keeps the source.
  const bytes = req.bytes.slice();
  return runOnce<StampRequest, StampReply>(make, { ...req, bytes }, {
    transfer: [bytes.buffer as ArrayBuffer],
    signal,
    fallback: async (r) => (await import('@core/pdf/stamp/ops')).handleStamp(r),
  });
}

export default function PdfStampTool(props: PdfStampToolProps) {
  const { m, path } = useI18n();
  useSeo(props.tool, props.copy);

  const [source, setSource] = createSignal<OpenSource | null>(null);
  const [busy, setBusy] = createSignal(false);
  const [error, setError] = createSignal('');
  const [locked, setLocked] = createSignal(false);
  const [previewIndex, setPreviewIndex] = createSignal(0);
  const [previewing, setPreviewing] = createSignal(false);
  const [previewError, setPreviewError] = createSignal('');
  // Compared by size, so redrawing the same page does not rebuild the overlay
  // (and drop a drag in progress) for an object that only looks new.
  const [shown, setShown] = createSignal<{ width: number; height: number } | null>(null, {
    equals: (a, b) => a?.width === b?.width && a?.height === b?.height,
  });
  const [saving, setSaving] = createSignal(false);
  const [saved, setSaved] = createSignal('');
  const workers = typeof Worker !== 'undefined';
  const unit = () => props.unit ?? 'page';
  let canvas!: HTMLCanvasElement;

  const job = () => {
    const s = source();
    return s ? props.job(s.info) : null;
  };
  /** Pages the preview can show: the source's, or the result's. */
  const outputPages = () => {
    const s = source();
    const j = job();
    if (!s) return 0;
    if (props.original || !j || typeof j === 'string') return s.info.pageCount;
    return outputPageCount(s.info.pageCount, j.kind, j.kind === 'n-up' ? j.perSheet : 1);
  };
  const jobProblem = () => {
    const j = job();
    return typeof j === 'string' ? j : '';
  };
  const missing = () => unprintable(props.texts?.() ?? []);

  function onPick(e: Event & { currentTarget: HTMLInputElement }) {
    const file = e.currentTarget.files?.[0];
    e.currentTarget.value = '';
    if (file) void accept(file);
  }
  usePasteFiles(isPdf, (files) => void accept(files[0]!));

  async function accept(file: File) {
    setSource(null);
    setError('');
    setLocked(false);
    setSaved('');
    setShown(null);
    setBusy(true);
    try {
      const bytes = new Uint8Array(await file.arrayBuffer());
      const reply = await call({ kind: 'inspect', bytes });
      if (reply.kind === 'unreadable') {
        setLocked(reply.reason === 'encrypted');
        setError(reply.reason === 'encrypted' ? UI.password : UI.unreadable);
        return;
      }
      if (reply.kind !== 'info') throw new Error(UI.unreadable);
      if (reply.info.pageCount === 0) {
        setError('This PDF has no pages.');
        return;
      }
      setPreviewIndex(0);
      setSource({ size: file.size, bytes, info: { ...reply.info, name: file.name } });
    } catch {
      setError(UI.unreadable);
    } finally {
      setBusy(false);
    }
  }

  // The live preview: one output page, made a moment after the last change.
  let pending: AbortController | null = null;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let seq = 0;
  onCleanup(() => {
    pending?.abort();
    clearTimeout(timer);
  });

  function refresh(s: OpenSource | null, j: StampJob | string | null, wanted: number, count: number) {
    const index = Math.min(wanted, Math.max(0, count - 1));
    pending?.abort();
    clearTimeout(timer);
    if (!s) return;
    if (props.original) {
      void draw(s.bytes, index + 1, ++seq);
      return;
    }
    if (!j || typeof j === 'string') return;
    const mine = ++seq;
    setPreviewing(true);
    timer = setTimeout(() => {
      const controller = new AbortController();
      pending = controller;
      call({ kind: 'apply', bytes: s.bytes, job: j, only: index }, controller.signal)
        .then((reply) => {
          if (mine !== seq || reply.kind !== 'result') return;
          return draw(reply.result.bytes, 1, mine);
        })
        .catch((err: unknown) => {
          if (mine !== seq || controller.signal.aborted) return;
          setPreviewError(err instanceof Error ? err.message : UI.failed);
          setPreviewing(false);
        });
    }, SETTLE_MS);
  }

  // An original-page preview does not follow the controls: redrawing it on
  // every change would only flicker under the visitor's drag.
  createEffect(
    on(
      () => [source(), props.original ? null : job(), previewIndex(), outputPages()] as const,
      ([s, j, wanted, count]) => refresh(s, j, wanted, count),
    ),
  );

  // Any change makes the last "Saved" line describe a file that no longer matches.
  createEffect(on(job, () => setSaved(''), { defer: true }));

  async function draw(bytes: Uint8Array, pageNumber: number, mine: number) {
    try {
      const { renderPage } = await import('@core/pdf/stamp/render');
      if (mine !== seq) return;
      const r = await renderPage(bytes, pageNumber, canvas, PREVIEW_CSS_WIDTH);
      if (mine !== seq) return;
      setShown(r);
      setPreviewError('');
    } catch {
      if (mine === seq) setPreviewError('The preview could not be drawn. The download may still work.');
    } finally {
      if (mine === seq) setPreviewing(false);
    }
  }

  async function save() {
    const s = source();
    const j = job();
    if (!s || !j || typeof j === 'string') return;
    setSaving(true);
    setSaved('');
    setError('');
    try {
      const reply = await call({ kind: 'apply', bytes: s.bytes, job: j });
      if (reply.kind !== 'result') throw new Error(UI.failed);
      const out: JobResult = reply.result;
      const name = `${s.info.name.replace(/\.pdf$/i, '')}-${props.suffix}.pdf`;
      download(new Blob([out.bytes as BlobPart], { type: 'application/pdf' }), name);
      setSaved(`Saved ${name}: ${plural(out.pages, 'page')}, ${kb(out.bytes.byteLength)}.`);
    } catch (err) {
      setError(err instanceof Error && err.message ? err.message : UI.failed);
    } finally {
      setSaving(false);
    }
  }

  return (
    <main class="mx-auto max-w-5xl px-6 py-12">
      <ToolHero title={props.copy.heroTitle} tool={props.tool} preview={props.preview}>
        {props.copy.heroNote}
      </ToolHero>

      <div class="mt-8 space-y-6">
        <div class="max-w-2xl">
          <label class="mb-2 block text-sm font-medium" for="stamp-file">
            {UI.pick}
          </label>
          <input
            id="stamp-file"
            type="file"
            accept="application/pdf,.pdf"
            onChange={onPick}
            class="box-border block w-full cursor-pointer rounded border border-border bg-surface p-2 text-sm text-fg file:me-3 file:cursor-pointer file:rounded file:border-0 file:bg-accent file:px-3 file:py-1.5 file:text-accent-fg"
          />
          <p class="mt-2 text-xs text-muted">{m.content.pasteHintFile}</p>
          <Show when={source()}>
            {(s) => (
              <p class="mt-2 text-xs text-muted">
                {s().info.name}, {plural(s().info.pageCount, 'page')}, {kb(s().size)}
              </p>
            )}
          </Show>
        </div>

        <Show when={busy()}>
          <p class="text-sm text-muted" role="status">
            {UI.reading}
          </p>
        </Show>

        <Show when={error()}>
          <p class="max-w-2xl rounded border border-danger bg-danger-soft p-3 text-sm text-fg" role="alert">
            {error()}{' '}
            <Show when={locked()}>
              <a href={path('pdf-password')} class="text-accent underline">
                Open the password tool
              </a>
            </Show>
          </p>
        </Show>

        <Show when={source()}>
          {(s) => (
            <div class="grid grid-cols-[minmax(0,1fr)] gap-6 md:grid-cols-[minmax(0,20rem)_minmax(0,1fr)]">
              {/* Preview first in page order, so on a phone it sits right above the controls that change it. */}
              <div class="min-w-0 space-y-2">
                <div class="flex flex-wrap items-center justify-between gap-2">
                  <p class="m-0 text-sm font-medium">{props.original ? 'Original page' : 'Preview'}</p>
                  <div class="flex items-center gap-2 text-sm">
                    <label for="stamp-preview-page" class="text-muted">
                      {unit() === 'sheet' ? 'Sheet' : unit() === 'side' ? 'Printed side' : 'Page'}
                    </label>
                    <input
                      id="stamp-preview-page"
                      type="number"
                      inputmode="numeric"
                      min={1}
                      max={Math.max(1, outputPages())}
                      value={Math.min(previewIndex(), outputPages() - 1) + 1}
                      onInput={(e) => {
                        const n = Math.round(Number(e.currentTarget.value));
                        if (Number.isFinite(n) && n >= 1 && n <= outputPages()) setPreviewIndex(n - 1);
                      }}
                      class="min-h-11 w-20 rounded border border-border bg-bg px-3 font-mono text-sm text-fg"
                    />
                    <span class="text-muted">of {outputPages()}</span>
                  </div>
                </div>
                <div class="flex min-h-40 items-center justify-center rounded border border-border bg-surface p-2">
                  <div class="relative inline-block max-w-full">
                    <canvas
                      ref={canvas}
                      role="img"
                      aria-label={props.original ? 'The original page' : 'Preview of the result'}
                      class="block h-auto max-h-[36rem] w-auto max-w-full shadow-sm"
                    />
                    <Show when={props.overlay && shown()}>
                      {(r) => <div class="absolute inset-0">{props.overlay!({ ...r(), index: Math.min(previewIndex(), outputPages() - 1) })}</div>}
                    </Show>
                  </div>
                </div>
                <p class="m-0 text-xs text-muted" role="status">
                  {previewing() ? 'Updating the preview…' : props.original ? 'The page as it shows now.' : 'This is the real output, drawn from the new file.'}
                </p>
                <Show when={previewError()}>
                  <p class="m-0 text-xs text-danger">{previewError()}</p>
                </Show>
              </div>

              <div class="min-w-0 space-y-5 md:order-first">
                {/* Built once per document; the controls' own bindings keep them live. */}
                {untrack(() => props.controls(s().info))}

                <Show when={props.summary?.(s().info)}>
                  {(line) => <p class="m-0 text-sm text-fg">{line()}</p>}
                </Show>

                <Show when={jobProblem()}>
                  {(msg) => (
                    <p class="m-0 rounded border border-danger bg-danger-soft p-3 text-sm text-fg" role="alert">
                      {msg()}
                    </p>
                  )}
                </Show>

                <Show when={missing().length > 0}>
                  <p class="m-0 rounded border border-border bg-surface p-3 text-sm text-fg">
                    The PDF cannot print these characters, and would show ? in their place: {missing().slice(0, 16).join(' ')}
                    {missing().length > 16 ? ' and more' : ''}. Its built-in font covers Western European letters only.
                  </p>
                </Show>

                <Show when={props.relayout && s().info.annotated}>
                  <p class="m-0 rounded border border-border bg-surface p-3 text-sm text-fg">
                    This PDF has links, comments or form fields. The new pages are drawn from the old ones, so those do not
                    come along: links stop working and form fields can no longer be filled in.
                  </p>
                </Show>

                <Show when={props.note}>
                  <div class="rounded border border-border bg-surface p-3 text-xs text-muted">{props.note}</div>
                </Show>

                <div class="space-y-2">
                  <Button onClick={() => void save()} disabled={saving() || typeof job() === 'string'}>
                    {saving() ? 'Making the PDF…' : 'Download PDF'}
                  </Button>
                  <Show when={!workers}>
                    <p class="m-0 text-xs text-muted">
                      This browser cannot run background work, so the PDF is made on this page. It may stop responding for
                      a few seconds on a long document.
                    </p>
                  </Show>
                  <Show when={saved()}>
                    <p class="m-0 rounded border border-success bg-success-soft p-3 text-sm text-fg" role="status">
                      {saved()}
                    </p>
                  </Show>
                </div>
              </div>
            </div>
          )}
        </Show>
      </div>
      <ToolContent route={props.tool} copy={props.copy} />
    </main>
  );
}

/**
 * A short choice as a row of buttons that wraps, so a long option such as
 * "Page 1 of 4" never pushes a phone screen sideways the way a segmented
 * control would.
 */
export function Choice<T extends string | number>(props: {
  legend: string;
  options: ReadonlyArray<{ value: T; label: string }>;
  value: T;
  onChange: (v: T) => void;
  hint?: string;
}) {
  return (
    <fieldset class="m-0 min-w-0 border-0 p-0">
      <legend class="mb-2 p-0 text-sm font-medium">{props.legend}</legend>
      <div class="flex flex-wrap gap-2">
        <For each={props.options}>
          {(o) => (
            <button
              type="button"
              aria-pressed={props.value === o.value}
              onClick={() => props.onChange(o.value)}
              class={`min-h-9 cursor-pointer rounded-full border px-3 py-1.5 text-sm font-medium transition ${
                props.value === o.value ? 'border-accent bg-accent text-accent-fg' : 'border-border bg-surface text-fg hover:border-accent'
              }`}
            >
              {o.label}
            </button>
          )}
        </For>
      </div>
      <Show when={props.hint}>
        <p class="mb-0 mt-2 text-xs text-muted">{props.hint}</p>
      </Show>
    </fieldset>
  );
}

export function PositionPicker(props: { value: Position; onChange: (v: Position) => void; legend?: string }) {
  return <Choice legend={props.legend ?? 'Position on the page'} options={POSITIONS} value={props.value} onChange={props.onChange} />;
}
