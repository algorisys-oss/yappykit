/**
 * The shared page of the one-PDF page tools: delete, extract, odd and even,
 * reorder, rotate, reverse, duplicate and blank-page removal.
 *
 *   <PdfPagesTool tool="pdf-rotate" copy={copy} preview={Preview} mode="rotate" />
 *
 * The visitor wants a page set, so the pages themselves are the control: a
 * thumbnail of each, clicked to choose it. A print-dialog box beside them
 * ("1-3, 7, 10-") does the same job for a long document, and the box owns the
 * choice: a click on a thumbnail rewrites the box, so the two never disagree.
 *
 * pdf-lib reads and writes in pages.worker.ts (core/pdf/pages/client).
 * pdf.js draws the thumbnails, parsing in its own worker; they are small,
 * drawn one at a time as they scroll into view, and stop at MAX_THUMBS.
 */
import { createEffect, createMemo, createSignal, For, onCleanup, onMount, Show, type JSX } from 'solid-js';
import { Button, SegmentedControl, Switch } from '../lib/zen';
import ToolHero from './ToolHero';
import ToolContent from '../routes/tool-content';
import { useSeo } from '../lib/seo';
import { useI18n } from '../i18n/runtime';
import { usePasteFiles, isPdf } from '../lib/paste';
import type { AnyToolKey } from '../i18n/routes';
import type { ToolCopy } from '../catalogue/types';
import { move } from '@core/list';
import {
  readSelection,
  formatPages,
  togglePage,
  planDelete,
  planKeep,
  planOddEven,
  planRotate,
  planReverse,
  planDuplicate,
  outputName,
  type Step,
  type Turn,
} from '@core/pdf/pages/plan';
import { isBlank, BLANK_COVERAGE } from '@core/pdf/pages/blank';
import { inspect, build } from '@core/pdf/pages/client';
import { openView, MAX_THUMBS, type PdfView } from '@core/pdf/pages/render';

export type PagesMode =
  | 'delete'
  | 'extract'
  | 'odd-even'
  | 'reorder'
  | 'rotate'
  | 'reverse'
  | 'duplicate'
  | 'delete-blank';

export interface PdfPagesToolProps {
  tool: AnyToolKey;
  copy: ToolCopy;
  preview: () => JSX.Element;
  mode: PagesMode;
}

interface Source {
  name: string;
  size: number;
  bytes: Uint8Array;
  pageCount: number;
  hasFormFields: boolean;
  hasOutline: boolean;
}

interface Output {
  url: string;
  name: string;
  label: string;
  size: number;
  pages: number;
}

interface Job {
  plans: { steps: Step[]; name: string; label: string }[];
}

export const kb = (n: number) =>
  n < 1024 * 1024 ? `${(n / 1024).toFixed(1)} KB` : `${(n / 1024 / 1024).toFixed(2)} MB`;
export const pagesLabel = (n: number) => (n === 1 ? '1 page' : `${n} pages`);

export const ENCRYPTED = 'This PDF is locked with a password. Remove the password first, then open it here again.';
export const UNREADABLE = 'This file could not be read as a PDF. It may be damaged, or not a PDF at all.';
const FAILED = 'The new PDF could not be written. The file may be damaged in a way this tool cannot work around.';

const TURNS: { value: `${Turn}`; label: string }[] = [
  { value: '90', label: '90° right' },
  { value: '180', label: '180°' },
  { value: '270', label: '90° left' },
];

const ODD_EVEN = [
  { value: 'both' as const, label: 'Both' },
  { value: 'odd' as const, label: 'Odd' },
  { value: 'even' as const, label: 'Even' },
];

const SELECT_LABEL: Partial<Record<PagesMode, string>> = {
  delete: 'Pages to delete',
  extract: 'Pages to keep',
  rotate: 'Pages to rotate',
  duplicate: 'Pages to copy',
};

const MAX_COPIES = 50;

const tileButton =
  'cursor-pointer rounded border border-border bg-bg px-2 py-1 text-xs font-medium text-fg disabled:cursor-not-allowed disabled:opacity-40';

export default function PdfPagesTool(props: PdfPagesToolProps) {
  const { m, path } = useI18n();
  useSeo(props.tool, props.copy);
  const mode = props.mode;
  const selecting = mode in SELECT_LABEL;

  const [source, setSource] = createSignal<Source | null>(null);
  const [view, setView] = createSignal<PdfView | null>(null);
  const [viewFailed, setViewFailed] = createSignal(false);
  const [error, setError] = createSignal('');
  const [reading, setReading] = createSignal(false);
  const [busy, setBusy] = createSignal(false);
  const [outputs, setOutputs] = createSignal<Output[]>([]);
  const [spec, setSpec] = createSignal('');

  const [turn, setTurn] = createSignal<Turn>(90);
  const [copies, setCopies] = createSignal(2);
  const [which, setWhich] = createSignal<'both' | 'odd' | 'even'>('both');
  const [reverseEven, setReverseEven] = createSignal(false);
  const [padBlank, setPadBlank] = createSignal(true);
  const [order, setOrder] = createSignal<number[]>([]);
  const [turns, setTurns] = createSignal<Record<number, Turn>>({});
  const [scanned, setScanned] = createSignal(0);
  const [found, setFound] = createSignal<{ page: number; coverage: number }[] | null>(null);
  const [keep, setKeep] = createSignal<number[]>([]);

  /** Thumbnail URLs by page, kept across re-renders so a moved tile is not drawn again. */
  let thumbs = new Map<number, Promise<string>>();
  let generation = 0;

  const clearOutputs = () => {
    for (const o of outputs()) URL.revokeObjectURL(o.url);
    setOutputs([]);
  };

  function reset() {
    generation++;
    clearOutputs();
    view()?.destroy();
    setView(null);
    setViewFailed(false);
    for (const t of thumbs.values()) void t.then(URL.revokeObjectURL, () => undefined);
    thumbs = new Map();
    setFound(null);
    setScanned(0);
    setKeep([]);
  }
  onCleanup(reset);

  const count = () => source()?.pageCount ?? 0;
  const selection = createMemo(() => readSelection(spec(), count()));
  const chosen = () => selection().pages;

  const rangeError = () => {
    const e = selection().error;
    if (!e) return '';
    if (e === 'syntax') return 'Use page numbers and ranges, like 1-3, 7, 10-.';
    return `This PDF has ${pagesLabel(count())}. Choose pages from 1 to ${count()}.`;
  };

  function onPick(e: Event & { currentTarget: HTMLInputElement }) {
    const file = e.currentTarget.files?.[0];
    e.currentTarget.value = '';
    if (file) void accept(file);
  }

  usePasteFiles(isPdf, (files) => void accept(files[0]!));

  async function accept(file: File) {
    reset();
    const mine = generation;
    setError('');
    setSource(null);
    setSpec('');
    setReading(true);
    try {
      const bytes = new Uint8Array(await file.arrayBuffer());
      const info = await inspect(bytes);
      if (mine !== generation) return;
      if (!info.ok) {
        setError(info.reason === 'encrypted' ? ENCRYPTED : UNREADABLE);
        return;
      }
      setSource({ name: file.name, size: file.size, bytes, ...info });
      setOrder(Array.from({ length: info.pageCount }, (_, i) => i + 1));
      setTurns({});
      try {
        const v = await openView(bytes);
        if (mine !== generation) return v.destroy();
        setView(v);
        if (mode === 'delete-blank') void scan(v, mine);
      } catch {
        if (mine === generation) setViewFailed(true);
      }
    } catch {
      if (mine === generation) setError(UNREADABLE);
    } finally {
      if (mine === generation) setReading(false);
    }
  }

  async function scan(v: PdfView, mine: number) {
    const hits: { page: number; coverage: number }[] = [];
    for (let n = 1; n <= v.pageCount; n++) {
      let ink;
      try {
        ink = await v.ink(n);
      } catch {
        if (mine === generation) setViewFailed(true);
        return;
      }
      if (mine !== generation) return;
      if (isBlank(ink)) hits.push({ page: n, coverage: ink.coverage });
      setScanned(n);
    }
    setFound(hits);
    setKeep([]);
  }

  function thumbnail(n: number): Promise<string> | null {
    const v = view();
    if (!v || n > MAX_THUMBS) return null;
    let t = thumbs.get(n);
    if (!t) {
      t = v.thumbnail(n);
      thumbs.set(n, t);
    }
    return t;
  }

  const choose = (pages: number[]) => {
    clearOutputs();
    setSpec(formatPages(pages));
  };

  const stem = () => source()?.name ?? 'document.pdf';

  /** What the button will do, or why it cannot yet. */
  const job = createMemo((): Job | { reason: string } => {
    const src = source();
    if (!src) return { reason: '' };
    const n = src.pageCount;
    const name = outputName(stem(), props.tool);
    const one = (steps: Step[]): Job => ({ plans: [{ steps, name, label: 'Download the PDF' }] });
    switch (mode) {
      case 'delete':
        if (chosen().length === 0) return { reason: 'Choose the pages to delete.' };
        if (chosen().length >= n) return { reason: 'That is every page. A PDF needs at least one page left.' };
        return one(planDelete(n, chosen()));
      case 'extract':
        if (chosen().length === 0) return { reason: 'Choose the pages to keep.' };
        return one(planKeep(chosen()));
      case 'rotate':
        if (chosen().length === 0) return { reason: 'Choose the pages to rotate, or click All pages.' };
        return one(planRotate(n, chosen(), turn()));
      case 'duplicate':
        if (chosen().length === 0) return { reason: 'Choose the pages to copy.' };
        return one(planDuplicate(n, chosen(), copies()));
      case 'reverse':
        if (n === 1) return { reason: 'This PDF has one page, so there is no order to reverse.' };
        return one(planReverse(n));
      case 'reorder':
        if (order().length === 0) return { reason: 'Every page is removed. Put at least one back with Start again.' };
        return one(order().map((page) => ({ doc: 0, page, turn: turns()[page] ?? 0 })));
      case 'odd-even': {
        const opts = { reverse: reverseEven(), padBlank: padBlank() };
        const odd = { steps: planOddEven(n, 'odd'), name: outputName(stem(), 'odd'), label: 'Download the odd pages' };
        const even = { steps: planOddEven(n, 'even', opts), name: outputName(stem(), 'even'), label: 'Download the even pages' };
        if (n === 1 && which() !== 'odd') return { reason: 'This PDF has one page, so it has no even pages.' };
        if (which() === 'odd') return { plans: [odd] };
        if (which() === 'even') return { plans: [even] };
        return { plans: [odd, even] };
      }
      case 'delete-blank': {
        const f = found();
        if (!f) return { reason: '' };
        const remove = f.map((h) => h.page).filter((p) => !keep().includes(p));
        if (remove.length === 0) return { reason: f.length ? 'Tick the pages to remove.' : '' };
        if (remove.length >= n) return { reason: 'Every page looks blank. A PDF needs at least one page left.' };
        return one(planDelete(n, remove));
      }
    }
  });

  const actionLabel = () => {
    const n = chosen().length;
    switch (mode) {
      case 'delete':
        return `Delete ${pagesLabel(n)}`;
      case 'extract':
        return `Extract ${pagesLabel(n)}`;
      case 'rotate':
        return `Rotate ${pagesLabel(n)}`;
      case 'duplicate':
        return 'Duplicate pages';
      case 'reverse':
        return 'Reverse the page order';
      case 'reorder':
        return 'Save the new order';
      case 'odd-even':
        return which() === 'both' ? 'Make the two files' : which() === 'odd' ? 'Extract the odd pages' : 'Extract the even pages';
      case 'delete-blank': {
        const f = found() ?? [];
        return `Remove ${pagesLabel(f.filter((h) => !keep().includes(h.page)).length)}`;
      }
    }
  };

  async function run() {
    const src = source();
    const j = job();
    if (!src || !('plans' in j)) return;
    clearOutputs();
    setError('');
    setBusy(true);
    const mine = generation;
    try {
      const files = await build([src.bytes], j.plans.map((p) => p.steps));
      if (mine !== generation) return;
      setOutputs(
        files.map((bytes, i) => ({
          url: URL.createObjectURL(new Blob([bytes as BlobPart], { type: 'application/pdf' })),
          name: j.plans[i]!.name,
          label: j.plans[i]!.label,
          size: bytes.byteLength,
          pages: j.plans[i]!.steps.length,
        })),
      );
    } catch {
      if (mine === generation) setError(FAILED);
    } finally {
      if (mine === generation) setBusy(false);
    }
  }

  /** Which pages show as chosen, for the tile styling. */
  const marked = createMemo(() => {
    if (selecting) return new Set(chosen());
    if (mode === 'odd-even' && which() !== 'both') {
      const parity = which() === 'odd' ? 1 : 0;
      return new Set(Array.from({ length: count() }, (_, i) => i + 1).filter((p) => p % 2 === parity));
    }
    return null;
  });

  const tileTurn = (page: number): number => {
    if (mode === 'rotate') return marked()?.has(page) ? turn() : 0;
    if (mode === 'reorder') return turns()[page] ?? 0;
    return 0;
  };

  const shown = () => {
    if (mode === 'reorder') return order();
    if (mode === 'reverse') return planReverse(count()).map((s) => ('page' in s ? s.page : 0));
    if (mode === 'delete-blank') return (found() ?? []).map((h) => h.page);
    return Array.from({ length: count() }, (_, i) => i + 1);
  };

  function badge(page: number): string {
    const on = marked()?.has(page);
    if (mode === 'delete') return on ? 'Delete' : '';
    if (mode === 'extract') return on ? 'Keep' : '';
    if (mode === 'duplicate') return on ? `× ${copies()}` : '';
    if (mode === 'odd-even') return page % 2 ? 'Odd' : 'Even';
    return '';
  }

  let dragFrom = -1;

  return (
    <main class="mx-auto max-w-3xl px-6 py-12">
      <ToolHero title={props.copy.heroTitle} tool={props.tool} preview={props.preview}>
        {props.copy.heroNote}
      </ToolHero>

      <div class="mt-8 space-y-6">
        <div>
          <label class="mb-2 block text-sm font-medium" for="pages-file">
            Choose a PDF
          </label>
          <input
            id="pages-file"
            type="file"
            accept="application/pdf,.pdf"
            onChange={onPick}
            class="box-border block w-full cursor-pointer rounded border border-border bg-surface p-2 text-sm text-fg file:me-3 file:cursor-pointer file:rounded file:border-0 file:bg-accent file:px-3 file:py-1.5 file:text-accent-fg"
          />
          <p class="mt-2 text-xs text-muted">{m.content.pasteHintFile}</p>
          <Show when={source()}>
            {(s) => (
              <p class="mt-2 text-sm text-fg" role="status">
                {s().name} · {pagesLabel(s().pageCount)} · {kb(s().size)}
              </p>
            )}
          </Show>
        </div>

        <Show when={reading()}>
          <p class="text-sm text-muted" role="status">
            Reading the PDF…
          </p>
        </Show>

        <Show when={error()}>
          <p class="m-0 rounded border border-danger bg-danger-soft p-3 text-sm text-fg" role="alert">
            {error()}{' '}
            <Show when={error() === ENCRYPTED}>
              <a href={path('pdf-password')} class="text-accent underline">
                Open the password tool
              </a>
            </Show>
          </p>
        </Show>

        <Show when={source()}>
          {(s) => (
            <>
              <Show when={s().hasOutline || s().hasFormFields}>
                <div class="rounded border border-border bg-surface p-3 text-sm text-muted">
                  <Show when={s().hasOutline}>
                    <p class="m-0">
                      This PDF has bookmarks. The new file will not: copying pages does not carry the bookmark list.
                    </p>
                  </Show>
                  <Show when={s().hasFormFields}>
                    <p class="m-0">
                      This PDF has form fields. What is typed in them still shows, but the new file is no longer
                      fillable.
                    </p>
                  </Show>
                </div>
              </Show>

              <Show when={selecting}>
                <div>
                  <label class="mb-2 block text-sm font-medium" for="pages-range">
                    {SELECT_LABEL[mode]}
                  </label>
                  <div class="flex flex-wrap items-center gap-2">
                    <input
                      id="pages-range"
                      type="text"
                      inputmode="numeric"
                      autocomplete="off"
                      value={spec()}
                      placeholder="e.g. 1-3, 7, 10-"
                      onInput={(e) => {
                        clearOutputs();
                        setSpec(e.currentTarget.value);
                      }}
                      class="box-border min-w-0 flex-1 rounded border border-border bg-surface px-3 py-2 font-mono text-sm text-fg"
                    />
                    <button type="button" class={tileButton + ' py-2'} onClick={() => choose(shown())}>
                      All pages
                    </button>
                    <button type="button" class={tileButton + ' py-2'} onClick={() => choose([])}>
                      Clear
                    </button>
                  </div>
                  <p class="mt-2 text-xs text-muted">
                    Click pages below to choose them, or type page numbers and ranges. 10- means page 10 to the end.
                  </p>
                  <Show when={rangeError()}>
                    <p class="mt-2 rounded border border-danger bg-danger-soft p-2 text-sm text-fg" role="alert">
                      {rangeError()}
                    </p>
                  </Show>
                </div>
              </Show>

              <Show when={mode === 'rotate'}>
                <div>
                  <p class="mb-2 text-sm font-medium">Turn by</p>
                  <SegmentedControl
                    aria-label="Turn by"
                    options={TURNS}
                    value={`${turn()}` as `${Turn}`}
                    onChange={(v) => {
                      clearOutputs();
                      setTurn(Number(v) as Turn);
                    }}
                  />
                  <p class="mt-2 text-xs text-muted">
                    The turn is saved in the page, not redrawn, so text stays text and nothing loses quality.
                  </p>
                </div>
              </Show>

              <Show when={mode === 'duplicate'}>
                <div>
                  <label class="mb-2 block text-sm font-medium" for="pages-copies">
                    Copies of each chosen page
                  </label>
                  <input
                    id="pages-copies"
                    type="number"
                    min="1"
                    max={MAX_COPIES}
                    value={copies()}
                    onInput={(e) => {
                      clearOutputs();
                      const v = Math.round(Number(e.currentTarget.value));
                      if (Number.isFinite(v)) setCopies(Math.min(MAX_COPIES, Math.max(1, v)));
                    }}
                    class="box-border w-24 rounded border border-border bg-surface px-3 py-2 text-sm text-fg"
                  />
                  <p class="mt-2 text-xs text-muted">
                    The original counts as one. 3 makes three of each chosen page, side by side, so one print job
                    gives three copies.
                  </p>
                </div>
              </Show>

              <Show when={mode === 'odd-even'}>
                <div class="space-y-3">
                  <div>
                    <p class="mb-2 text-sm font-medium">Pages to take</p>
                    <SegmentedControl
                      aria-label="Pages to take"
                      options={ODD_EVEN}
                      value={which()}
                      onChange={(v) => {
                        clearOutputs();
                        setWhich(v);
                      }}
                    />
                  </div>
                  <Show when={which() !== 'odd'}>
                    <label class="flex items-center gap-3 text-sm text-fg">
                      <Switch
                        checked={reverseEven()}
                        onChange={(v: boolean) => {
                          clearOutputs();
                          setReverseEven(v);
                        }}
                      />
                      Even pages in reverse order
                    </label>
                    <Show when={s().pageCount % 2 === 1}>
                      <label class="flex items-center gap-3 text-sm text-fg">
                        <Switch
                          checked={padBlank()}
                          onChange={(v: boolean) => {
                            clearOutputs();
                            setPadBlank(v);
                          }}
                        />
                        Add a blank back for page {s().pageCount}
                      </label>
                    </Show>
                  </Show>
                  <p class="m-0 text-xs text-muted">
                    To print both sides on a one-sided printer: print the odd file, put the printed stack back in the
                    tray, then print the even file. If the backs come out in the wrong order, turn on Even pages in
                    reverse order. Try it with a short document first, as printers feed paper differently.
                  </p>
                </div>
              </Show>

              <Show when={mode === 'delete-blank'}>
                <div role="status">
                  <Show
                    when={found()}
                    fallback={
                      <Show when={!viewFailed()}>
                        <p class="m-0 text-sm text-muted">
                          Checking page {Math.min(scanned() + 1, s().pageCount)} of {s().pageCount}…
                        </p>
                      </Show>
                    }
                  >
                    {(f) => (
                      <p class="m-0 text-sm text-fg">
                        {f().length === 0
                          ? `Checked ${pagesLabel(s().pageCount)}. No blank pages found.`
                          : `Checked ${pagesLabel(s().pageCount)}. Found ${f().length === 1 ? '1 blank page' : `${f().length} blank pages`}: ${f()
                              .map((h) => h.page)
                              .join(', ')}.`}
                      </p>
                    )}
                  </Show>
                </div>
                <Show when={(found() ?? []).length > 0}>
                  <p class="m-0 text-xs text-muted">
                    A page counts as blank when less than {BLANK_COVERAGE * 100}% of it is ink, after ignoring specks,
                    faint show-through and the edges of the sheet. Untick any page you want to keep.
                  </p>
                </Show>
              </Show>

              <Show when={viewFailed()}>
                <p class="m-0 rounded border border-warning bg-warning-soft p-3 text-sm text-fg" role="alert">
                  {mode === 'delete-blank'
                    ? 'This PDF could not be drawn in this browser, so its pages could not be checked for ink.'
                    : 'This PDF could not be drawn in this browser, so the pages show as numbers. Everything else works.'}
                </p>
              </Show>

              <Show when={mode === 'reverse' && count() > 1}>
                <p class="m-0 text-sm text-muted">The new order:</p>
              </Show>

              <Show when={mode === 'reorder'}>
                <div class="flex flex-wrap items-center justify-between gap-2">
                  <p class="m-0 text-xs text-muted">
                    Drag a page to move it, or use its arrow buttons. ↻ turns it, ✕ removes it.
                  </p>
                  <button
                    type="button"
                    class={tileButton + ' py-2'}
                    onClick={() => {
                      clearOutputs();
                      setOrder(Array.from({ length: count() }, (_, i) => i + 1));
                      setTurns({});
                    }}
                  >
                    Start again
                  </button>
                </div>
              </Show>

              <ul
                class={`m-0 grid list-none gap-3 p-0 ${mode === 'reorder' ? 'grid-cols-2 sm:grid-cols-4' : 'grid-cols-3 sm:grid-cols-5'}`}
                aria-label="Pages"
              >
                <For each={shown()}>
                  {(page, i) => {
                    const on = () => marked()?.has(page) ?? false;
                    const dim = () =>
                      (mode === 'delete' && on()) ||
                      (mode === 'odd-even' && marked() !== null && !on()) ||
                      (mode === 'delete-blank' && keep().includes(page));
                    const picture = (
                      <Thumb
                        page={page}
                        src={view() ? thumbnail(page) : null}
                        turn={tileTurn(page)}
                        dim={dim()}
                        badge={badge(page)}
                      />
                    );
                    return (
                      <li
                        class="min-w-0"
                        draggable={mode === 'reorder'}
                        onDragStart={(e) => {
                          dragFrom = i();
                          e.dataTransfer?.setData('text/plain', String(page));
                        }}
                        onDragOver={(e) => mode === 'reorder' && e.preventDefault()}
                        onDrop={(e) => {
                          if (mode !== 'reorder' || dragFrom < 0) return;
                          e.preventDefault();
                          clearOutputs();
                          setOrder(move(order(), dragFrom, i()));
                          dragFrom = -1;
                        }}
                      >
                        <Show
                          when={selecting}
                          fallback={
                            <div class={`rounded border p-1.5 ${on() ? 'border-accent' : 'border-border'}`}>
                              {picture}
                              <p class="m-0 mt-1 text-center text-xs text-fg">Page {page}</p>
                              <Show when={mode === 'delete-blank'}>
                                <label class="mt-1 flex items-center justify-center gap-1.5 text-xs text-fg">
                                  <input
                                    type="checkbox"
                                    checked={!keep().includes(page)}
                                    onChange={(e) => {
                                      clearOutputs();
                                      const remove = e.currentTarget.checked;
                                      setKeep(remove ? keep().filter((p) => p !== page) : [...keep(), page]);
                                    }}
                                  />
                                  Remove page {page}
                                </label>
                              </Show>
                              <Show when={mode === 'reorder'}>
                                <div class="mt-1 flex flex-wrap justify-center gap-1">
                                  <button
                                    type="button"
                                    class={tileButton}
                                    aria-label={`Move page ${page} earlier`}
                                    disabled={i() === 0}
                                    onClick={() => {
                                      clearOutputs();
                                      setOrder(move(order(), i(), i() - 1));
                                    }}
                                  >
                                    ←
                                  </button>
                                  <button
                                    type="button"
                                    class={tileButton}
                                    aria-label={`Move page ${page} later`}
                                    disabled={i() === order().length - 1}
                                    onClick={() => {
                                      clearOutputs();
                                      setOrder(move(order(), i(), i() + 1));
                                    }}
                                  >
                                    →
                                  </button>
                                  <button
                                    type="button"
                                    class={tileButton}
                                    aria-label={`Turn page ${page} right`}
                                    onClick={() => {
                                      clearOutputs();
                                      setTurns({ ...turns(), [page]: (((turns()[page] ?? 0) + 90) % 360) as Turn });
                                    }}
                                  >
                                    ↻
                                  </button>
                                  <button
                                    type="button"
                                    class={tileButton}
                                    aria-label={`Remove page ${page}`}
                                    onClick={() => {
                                      clearOutputs();
                                      setOrder(order().filter((p) => p !== page));
                                    }}
                                  >
                                    ✕
                                  </button>
                                </div>
                              </Show>
                            </div>
                          }
                        >
                          <button
                            type="button"
                            aria-pressed={on()}
                            aria-label={`Page ${page}`}
                            onClick={() => choose(togglePage(chosen(), page))}
                            class={`block w-full cursor-pointer rounded border-2 bg-bg p-1 text-fg ${on() ? 'border-accent' : 'border-border'}`}
                          >
                            {picture}
                            <span class="mt-1 block text-center text-xs">Page {page}</span>
                          </button>
                        </Show>
                      </li>
                    );
                  }}
                </For>
              </ul>
              <Show when={count() > MAX_THUMBS && view()}>
                <p class="m-0 text-xs text-muted">
                  Pages after {MAX_THUMBS} show as numbers, to keep the page quick. Every page can still be chosen.
                </p>
              </Show>

              <Show when={'reason' in job() && (job() as { reason: string }).reason}>
                {(reason) => <p class="m-0 text-sm text-muted">{reason()}</p>}
              </Show>

              <Show when={'plans' in job()}>
                <div>
                  <Button onClick={() => void run()} disabled={busy()}>
                    {busy() ? 'Writing the PDF…' : actionLabel()}
                  </Button>
                </div>
              </Show>

              <Show when={typeof Worker === 'undefined'}>
                <p class="m-0 text-xs text-muted">
                  This browser cannot run background work, so the page may pause while the PDF is written.
                </p>
              </Show>
            </>
          )}
        </Show>

        <Show when={outputs().length > 0}>
          <div class="space-y-3">
            <For each={outputs()}>
              {(o) => (
                <div class="space-y-2 rounded border border-success bg-success-soft p-3">
                  <p class="m-0 text-sm text-fg" role="status">
                    Done. {o.name} has {pagesLabel(o.pages)}.
                  </p>
                  <a
                    href={o.url}
                    download={o.name}
                    class="inline-flex items-center rounded bg-accent px-4 py-2 text-sm font-medium text-accent-fg no-underline"
                  >
                    {o.label} ({kb(o.size)})
                  </a>
                </div>
              )}
            </For>
          </div>
        </Show>
      </div>
      <ToolContent route={props.tool} copy={props.copy} />
    </main>
  );
}

/**
 * One page's picture. Asks for its thumbnail only once it scrolls near the
 * screen, so a long document draws the pages the visitor looks at first.
 */
export function Thumb(props: { page: number; src: Promise<string> | null; turn: number; dim?: boolean; badge?: string }) {
  const [url, setUrl] = createSignal('');
  const [near, setNear] = createSignal(typeof IntersectionObserver === 'undefined');
  let box!: HTMLDivElement;
  onMount(() => {
    if (near()) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          io.disconnect();
          setNear(true);
        }
      },
      { rootMargin: '200px' },
    );
    io.observe(box);
    onCleanup(() => io.disconnect());
  });
  // props.src is read only once the tile is near the screen, which is what
  // starts the render; and again if the document view arrives after that.
  createEffect(() => {
    const p = near() ? props.src : null;
    if (p) void p.then(setUrl, () => undefined);
  });
  return (
    <div
      ref={box}
      class="relative flex aspect-square items-center justify-center overflow-hidden rounded-sm bg-surface"
    >
      <Show when={url()} fallback={<span class="font-mono text-lg text-muted">{props.page}</span>}>
        <img
          src={url()}
          alt=""
          class={`max-h-full max-w-full object-contain shadow-sm transition-transform ${props.dim ? 'opacity-30' : ''}`}
          style={{ transform: props.turn ? `rotate(${props.turn}deg)` : undefined }}
        />
      </Show>
      <Show when={props.badge}>
        <span class="absolute left-1 top-1 rounded-sm bg-accent px-1.5 py-0.5 text-xs font-medium text-accent-fg">
          {props.badge}
        </span>
      </Show>
    </div>
  );
}
