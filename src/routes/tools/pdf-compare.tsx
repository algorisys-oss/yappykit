import { createEffect, createMemo, createSignal, For, on, onCleanup, Show } from 'solid-js';
import { SegmentedControl } from '../../lib/zen';
import ToolHero from '../../components/ToolHero';
import { PdfFileInput } from '../../components/PdfPage';
import { CheckField } from '../../components/DesignControls';
import { blobOf } from '../../components/ImagePicker';
import { Preview } from '../previews/pdf-compare';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { useI18n } from '../../i18n/runtime';
import { usePasteFiles, isPdf } from '../../lib/paste';
import { openPdf, pageSizes, pageItems, drawPage, PdfPasswordError, type OpenPdf, type PageSize } from '@core/pdf/view/pdfjs';
import { itemsToText } from '@core/pdf/text-layout';
import { comparePages, pageCountNote, type PageComparison } from '@core/pdf/view/compare';
import { parsePage } from '@core/pdf/view/zoom';
import { dpiToScale, renderSize } from '@core/pdf/plan';
import { runOnce, workerOrNull } from '@core/workers/once';
import { diffPixels, diffSummary, planCompare, type DiffRequest, type DiffResult } from '@core/image/compare/diff';
import copy from '../../catalogue/pdf-compare/copy';

/**
 * PDF Compare (English only; see src/catalogue).
 *
 * Two answers to "what changed". The text view compares page N with page N
 * through the tested line diff (core/pdf/view/compare). The visual view draws
 * one page of each at the same resolution and counts the pixels that differ,
 * in the Image Compare tool's worker, which catches what text cannot: a moved
 * picture, a new colour, a scan. Different page counts and page sizes are
 * stated, never quietly trimmed.
 */

type View = 'text' | 'visual';

interface Side {
  name: string;
  pdf: OpenPdf;
  sizes: PageSize[];
  texts: string[];
}

interface Visual {
  summary: string;
  url: string;
  sizeNote: string;
}

const PASSWORD = 'is locked with a password. Remove the password first with Password-protect a PDF, then open it here.';
/** 100 DPI: enough to see a changed word, small enough to compare a page in a moment. */
const VISUAL_DPI = 100;
/** Re-encoding noise between two PDF writers moves edge pixels a few levels without a visible change. */
const TOLERANCE = 10;
/** A page with more changed lines than this shows the first ones and a count. */
const MAX_ROWS = 300;

const makeWorker = workerOrNull(() => new Worker(new URL('../../core/image/compare/diff.worker.ts', import.meta.url), { type: 'module' }));

const plural = (n: number, one: string, many: string) => `${n.toLocaleString('en')} ${n === 1 ? one : many}`;

export default function Tool() {
  const { path } = useI18n();
  useSeo('pdf-compare', copy);

  const [a, setA] = createSignal<Side | null>(null);
  const [b, setB] = createSignal<Side | null>(null);
  const [error, setError] = createSignal('');
  const [locked, setLocked] = createSignal(false);
  const [loading, setLoading] = createSignal(0);
  const [view, setView] = createSignal<View>('text');
  const [ignoreSpace, setIgnoreSpace] = createSignal(true);
  const [page, setPage] = createSignal(1);
  const [pageText, setPageText] = createSignal('1');
  const [visual, setVisual] = createSignal<Visual | null>(null);
  const [visualNote, setVisualNote] = createSignal('');
  const [busy, setBusy] = createSignal(false);
  const gens = { a: 0, b: 0 };
  let run = 0;
  let abort: AbortController | null = null;

  const dropVisual = () => {
    const v = visual();
    if (v) URL.revokeObjectURL(v.url);
    setVisual(null);
  };
  onCleanup(() => {
    abort?.abort();
    dropVisual();
    a()?.pdf.close();
    b()?.pdf.close();
  });

  async function load(file: File, slot: 'a' | 'b') {
    const mine = ++gens[slot];
    setError('');
    setLocked(false);
    setLoading((n) => n + 1);
    try {
      const pdf = await openPdf(file);
      const sizes = await pageSizes(pdf.doc);
      const texts: string[] = [];
      for (let i = 1; i <= sizes.length; i++) texts.push(itemsToText(await pageItems(pdf.doc, i)));
      if (mine !== gens[slot]) return pdf.close();
      const side = { name: file.name, pdf, sizes, texts };
      if (slot === 'a') {
        a()?.pdf.close();
        setA(side);
      } else {
        b()?.pdf.close();
        setB(side);
      }
    } catch (err) {
      if (mine !== gens[slot]) return;
      const locked = err instanceof PdfPasswordError;
      setLocked(locked);
      setError(`${file.name} ${locked ? PASSWORD : 'could not be opened as a PDF. It may be damaged, or not a PDF at all.'}`);
    } finally {
      setLoading((n) => n - 1);
    }
  }

  usePasteFiles(isPdf, (files) => {
    if (files.length >= 2) {
      void load(files[0]!, 'a');
      void load(files[1]!, 'b');
    } else if (files[0]) void load(files[0], a() && !b() ? 'b' : 'a');
  });

  const both = () => {
    const x = a();
    const y = b();
    return x && y ? { x, y } : null;
  };

  const result = createMemo(() => {
    const p = both();
    return p ? comparePages(p.x.texts, p.y.texts, { ignoreWhitespace: ignoreSpace() }) : null;
  });
  const noText = () => {
    const p = both();
    return !!p && p.x.texts.every((t) => t.trim() === '') && p.y.texts.every((t) => t.trim() === '');
  };
  const maxPages = () => Math.max(a()?.sizes.length ?? 0, b()?.sizes.length ?? 0);

  function goTo(n: number) {
    const p = Math.min(Math.max(1, maxPages()), Math.max(1, n));
    setPage(p);
    setPageText(String(p));
  }

  /** One page drawn at the compare resolution, as pixels. The canvas is released at once. */
  async function pixels(side: Side, n: number) {
    const s = side.sizes[n - 1]!;
    const size = renderSize(s.width, s.height, dpiToScale(VISUAL_DPI));
    const canvas = document.createElement('canvas');
    canvas.width = size.width;
    canvas.height = size.height;
    try {
      await drawPage(side.pdf.doc, n, canvas, size.scale).promise;
      return canvas.getContext('2d')!.getImageData(0, 0, size.width, size.height);
    } finally {
      canvas.width = 0;
      canvas.height = 0;
    }
  }

  async function compareVisual() {
    const p = both();
    const n = page();
    const mine = ++run;
    abort?.abort();
    dropVisual();
    setVisualNote('');
    if (!p || view() !== 'visual') return;
    if (n > p.x.sizes.length || n > p.y.sizes.length) {
      setVisualNote(`Page ${n} is only in the ${n > p.x.sizes.length ? 'second' : 'first'} PDF, so there is nothing to compare it with.`);
      return;
    }
    abort = new AbortController();
    setBusy(true);
    try {
      const [pa, pb] = await Promise.all([pixels(p.x, n), pixels(p.y, n)]);
      const plan = planCompare(pa.width, pa.height, pb.width, pb.height, 'overlap');
      const crop = (img: ImageData) => {
        if (img.width === plan.width && img.height === plan.height) return img.data;
        const out = new Uint8ClampedArray(plan.width * plan.height * 4);
        for (let y = 0; y < plan.height; y++) out.set(img.data.subarray(y * img.width * 4, (y * img.width + plan.width) * 4), y * plan.width * 4);
        return out;
      };
      const da = crop(pa);
      const db = crop(pb);
      const req: DiffRequest = {
        a: { data: da, width: plan.width, height: plan.height },
        b: { data: db, width: plan.width, height: plan.height },
        tolerance: TOLERANCE,
      };
      const r = await runOnce<DiffRequest, DiffResult>(makeWorker, req, {
        transfer: [da.buffer, db.buffer],
        signal: abort.signal,
        fallback: diffPixels,
      });
      const canvas = document.createElement('canvas');
      canvas.width = r.width;
      canvas.height = r.height;
      canvas.getContext('2d')!.putImageData(new ImageData(new Uint8ClampedArray(r.mask), r.width, r.height), 0, 0);
      const blob = await blobOf(canvas);
      canvas.width = 0;
      canvas.height = 0;
      if (mine !== run) return;
      setVisual({
        summary: diffSummary(r.differing, r.total),
        url: URL.createObjectURL(blob),
        sizeNote: plan.sameSize ? '' : 'The two pages are different sizes, so only the area they share, from the top left corner, is compared.',
      });
    } catch (err) {
      if (mine === run && !(err instanceof Error && err.message === 'Cancelled')) {
        setVisualNote('This page could not be compared. It may be too large for this device.');
      }
    } finally {
      if (mine === run) setBusy(false);
    }
  }

  createEffect(on([a, b, page, view], () => void compareVisual()));

  const field = 'min-h-11 rounded border border-border bg-bg px-2 text-sm text-fg';
  const control =
    'inline-flex min-h-11 min-w-11 cursor-pointer items-center justify-center rounded border border-border bg-transparent px-3 text-sm font-medium text-fg hover:border-accent disabled:cursor-not-allowed disabled:opacity-50';
  const statusLabel: Record<PageComparison['status'], string> = {
    same: 'No changes',
    changed: '',
    onlyFirst: 'Only in the first PDF',
    onlySecond: 'Only in the second PDF',
  };

  return (
    <main class="mx-auto max-w-3xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="pdf-compare" preview={Preview}>
        {copy.heroNote}
      </ToolHero>

      <div class="mt-8 space-y-6">
        <div class="grid gap-4 sm:grid-cols-2">
          <div>
            <PdfFileInput id="pdf-compare-a" label="First PDF" onFile={(f) => void load(f, 'a')} />
            <Show when={a()}>{(s) => <p class="mt-2 text-xs text-muted">{s().name}, {plural(s().sizes.length, 'page', 'pages')}</p>}</Show>
          </div>
          <div>
            <PdfFileInput id="pdf-compare-b" label="Second PDF" onFile={(f) => void load(f, 'b')} />
            <Show when={b()}>{(s) => <p class="mt-2 text-xs text-muted">{s().name}, {plural(s().sizes.length, 'page', 'pages')}</p>}</Show>
          </div>
        </div>
        <p class="text-xs text-muted">Both files are opened in this tab and are not uploaded. You can also paste PDFs with Ctrl+V.</p>

        <Show when={loading() > 0}>
          <p class="text-sm text-muted" role="status">Reading…</p>
        </Show>

        <Show when={error()}>
          <p class="rounded border border-danger bg-danger-soft p-3 text-sm text-fg" role="alert">
            {error()}{' '}
            <Show when={locked()}>
              <a href={path('pdf-password')} class="text-accent underline">Open the password tool</a>
            </Show>
          </p>
        </Show>

        <Show when={both()}>
          {(p) => (
            <div class="space-y-4">
              <p class="text-sm text-fg" role="status">{pageCountNote(p().x.sizes.length, p().y.sizes.length)}</p>
              <SegmentedControl
                aria-label="What to compare"
                options={[
                  { value: 'text' as const, label: 'Text changes' },
                  { value: 'visual' as const, label: 'Visual changes' },
                ]}
                value={view()}
                onChange={setView}
              />

              <Show when={view() === 'text' && result()}>
                {(r) => (
                  <div class="space-y-3">
                    <CheckField id="pdf-compare-space" label="Ignore changes in spacing only" checked={ignoreSpace()} onChange={setIgnoreSpace} />
                    <Show
                      when={!noText()}
                      fallback={
                        <p class="rounded border border-warning bg-warning-soft p-3 text-sm text-fg">
                          Neither PDF has any text inside it. They are probably scans, which are pictures of pages. Use Visual changes to compare them.
                        </p>
                      }
                    >
                      <p class="rounded border border-border bg-surface p-3 text-sm text-fg">
                        {r().changed === 0 && r().onlyFirst === 0 && r().onlySecond === 0
                          ? 'No text differences. Every page has the same text in both PDFs.'
                          : r().changed === 0
                            ? 'No text differences on the pages both PDFs have.'
                            : `${plural(r().changed, 'page has', 'pages have')} text changes, ${plural(r().same, 'page is', 'pages are')} the same.`}
                      </p>
                    </Show>
                    <ul class="m-0 list-none space-y-3 p-0">
                      <For each={r().pages}>
                        {(pg) => (
                          <li class="rounded border border-border">
                            <p class="m-0 flex flex-wrap items-baseline justify-between gap-2 border-b border-border px-3 py-2 text-sm">
                              <span class="font-medium text-fg">Page {pg.page}</span>
                              <span class="text-xs text-muted">
                                {pg.status === 'changed' ? `${plural(pg.removed, 'line', 'lines')} removed, ${plural(pg.added, 'line', 'lines')} added` : statusLabel[pg.status]}
                              </span>
                            </p>
                            <Show when={pg.status === 'changed'}>
                              <div class="overflow-x-auto">
                                <table class="w-full border-collapse font-mono text-xs">
                                  <tbody>
                                    <For each={pg.lines.filter((l) => l.type !== 'same').slice(0, MAX_ROWS)}>
                                      {(l) => (
                                        <tr class={l.type === 'del' ? 'bg-danger-soft' : 'bg-success-soft'}>
                                          <td class="w-6 select-none px-2 align-top text-fg" aria-label={l.type === 'del' ? 'removed' : 'added'}>
                                            {l.type === 'del' ? '−' : '+'}
                                          </td>
                                          <td class="whitespace-pre-wrap break-all pe-2 text-fg">
                                            <Show when={l.parts} fallback={l.text || ' '}>
                                              {(parts) => (
                                                <For each={parts()}>
                                                  {(part) => (
                                                    <span class={part.changed ? (l.type === 'del' ? 'rounded-sm bg-danger text-danger-fg' : 'rounded-sm bg-success text-success-fg') : ''}>
                                                      {part.text}
                                                    </span>
                                                  )}
                                                </For>
                                              )}
                                            </Show>
                                          </td>
                                        </tr>
                                      )}
                                    </For>
                                  </tbody>
                                </table>
                              </div>
                              <Show when={pg.added + pg.removed > MAX_ROWS}>
                                <p class="m-0 px-3 py-2 text-xs text-muted">Showing the first {MAX_ROWS} changed lines of {pg.added + pg.removed}.</p>
                              </Show>
                            </Show>
                          </li>
                        )}
                      </For>
                    </ul>
                  </div>
                )}
              </Show>

              <Show when={view() === 'visual'}>
                <div class="space-y-3">
                  <div class="flex flex-wrap items-center gap-2">
                    <button type="button" class={control} aria-label="Previous page" disabled={page() <= 1} onClick={() => goTo(page() - 1)}>
                      ‹
                    </button>
                    <input
                      type="text"
                      inputmode="numeric"
                      aria-label="Page number"
                      value={pageText()}
                      onInput={(e) => {
                        setPageText(e.currentTarget.value);
                        const n = parsePage(e.currentTarget.value, maxPages());
                        if (n) goTo(n);
                      }}
                      onBlur={() => setPageText(String(page()))}
                      class={`${field} box-border w-14 text-center font-mono`}
                    />
                    <span class="text-sm text-muted">of {maxPages()}</span>
                    <button type="button" class={control} aria-label="Next page" disabled={page() >= maxPages()} onClick={() => goTo(page() + 1)}>
                      ›
                    </button>
                  </div>
                  <Show when={busy()}>
                    <p class="text-sm text-muted" role="status">Comparing page {page()}…</p>
                  </Show>
                  <Show when={visualNote()}>
                    <p class="rounded border border-warning bg-warning-soft p-3 text-sm text-fg">{visualNote()}</p>
                  </Show>
                  <Show when={visual()}>
                    {(v) => (
                      <div class="space-y-2">
                        <p class="text-sm text-fg" role="status">Page {page()}: {v().summary}</p>
                        <Show when={v().sizeNote}>
                          <p class="text-xs text-muted">{v().sizeNote}</p>
                        </Show>
                        <img src={v().url} alt={`Page ${page()} with the changed pixels in red`} class="block w-full rounded border border-border" />
                        <p class="text-xs text-muted">Changed pixels are red; everything else is faded grey from the first PDF.</p>
                      </div>
                    )}
                  </Show>
                </div>
              </Show>
            </div>
          )}
        </Show>
      </div>
      <ToolContent route="pdf-compare" copy={copy} />
    </main>
  );
}
