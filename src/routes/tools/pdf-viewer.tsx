import { batch, createEffect, createMemo, createSignal, For, on, onCleanup, onMount, Show } from 'solid-js';
import ToolHero from '../../components/ToolHero';
import { PdfPage, PdfFileInput } from '../../components/PdfPage';
import { GhostButton } from '../../components/DesignControls';
import { Preview } from '../previews/pdf-viewer';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { useI18n } from '../../i18n/runtime';
import { usePasteFiles, isPdf } from '../../lib/paste';
import { openPdf, pageSizes, pageItems, readOutline, toViewportBox, PdfPasswordError, type OpenPdf, type PageSize } from '@core/pdf/view/pdfjs';
import { CSS_PER_PT, fitWidth, fitPage, clampZoom, stepZoom, zoomLabel, parsePage, MIN_ZOOM, MAX_ZOOM } from '@core/pdf/view/zoom';
import { findInPages, itemHits, type SearchResult } from '@core/pdf/view/search';
import { flattenOutline, type OutlineRow } from '@core/pdf/view/outline';
import { itemsToText, type TextItem } from '@core/pdf/text-layout';
import copy from '../../catalogue/pdf-viewer/copy';

/**
 * PDF Viewer (English only; see src/catalogue).
 *
 * Pages are laid out at their real sizes straight away and drawn only when
 * they scroll near (components/PdfPage), so opening a long document is quick
 * and memory follows what is on screen. Text is read only when the visitor
 * first searches, because most visits never do.
 */

type ZoomMode = 'width' | 'page' | 'custom';

interface Loaded {
  name: string;
  pdf: OpenPdf;
  sizes: PageSize[];
  outline: OutlineRow[];
}

interface Box {
  left: number;
  top: number;
  width: number;
  height: number;
}

const PASSWORD = 'This PDF is locked with a password. Remove the password first with Password-protect a PDF, then open it here.';
const FAILED = 'This file could not be opened as a PDF. It may be damaged, or not a PDF at all.';
/** Space between pages and around them inside the scroll box, in CSS pixels. */
const GAP = 16;

const plural = (n: number, one: string, many: string) => `${n.toLocaleString('en')} ${n === 1 ? one : many}`;

export default function Tool() {
  const { path } = useI18n();
  useSeo('pdf-viewer', copy);

  const [doc, setDoc] = createSignal<Loaded | null>(null);
  const [error, setError] = createSignal('');
  const [opening, setOpening] = createSignal(false);
  const [mode, setMode] = createSignal<ZoomMode>('width');
  const [custom, setCustom] = createSignal(1);
  const [current, setCurrent] = createSignal(1);
  const [pageText, setPageText] = createSignal('1');
  const [boxW, setBoxW] = createSignal(600);
  const [boxH, setBoxH] = createSignal(600);
  const [query, setQuery] = createSignal('');
  const [result, setResult] = createSignal<SearchResult | null>(null);
  const [searching, setSearching] = createSignal(false);
  /** Hit boxes per page at zoom 1 (CSS pixels at 1 CSS pixel per point), scaled on draw. */
  const [hitBoxes, setHitBoxes] = createSignal<Map<number, Box[]>>(new Map());
  let scroller!: HTMLDivElement;
  const pageEls: HTMLDivElement[] = [];
  /** Each page's runs, read once on the first search. */
  let items: TextItem[][] | null = null;
  let texts: string[] | null = null;
  let generation = 0;

  onCleanup(() => doc()?.pdf.close());

  async function open(file: File) {
    const mine = ++generation;
    setError('');
    setOpening(true);
    try {
      const pdf = await openPdf(file);
      const [sizes, outline] = await Promise.all([pageSizes(pdf.doc), readOutline(pdf.doc)]);
      if (mine !== generation) return pdf.close();
      doc()?.pdf.close();
      items = null;
      texts = null;
      pageEls.length = 0;
      batch(() => {
        setDoc({ name: file.name, pdf, sizes, outline: flattenOutline(outline) });
        setMode('width');
        setCurrent(1);
        setPageText('1');
        setResult(null);
        setHitBoxes(new Map());
      });
      scroller.scrollTop = 0;
    } catch (err) {
      if (mine === generation) setError(err instanceof PdfPasswordError ? PASSWORD : FAILED);
    } finally {
      if (mine === generation) setOpening(false);
    }
  }

  usePasteFiles(isPdf, (files) => void open(files[0]!));

  onMount(() => {
    const ro = new ResizeObserver(() => {
      setBoxW(scroller.clientWidth);
      setBoxH(scroller.clientHeight);
    });
    ro.observe(scroller);
    onCleanup(() => ro.disconnect());
  });

  /**
   * Fit modes measure the first page. Measuring the page in view would change
   * the zoom as a mixed document scrolls past a landscape insert, and the
   * pages would jump under the reader.
   */
  const zoom = createMemo(() => {
    const d = doc();
    if (!d || mode() === 'custom') return clampZoom(custom());
    const size = d.sizes[0]!;
    return mode() === 'width'
      ? fitWidth(size.width, boxW() - 2 * GAP)
      : fitPage(size.width, size.height, boxW() - 2 * GAP, boxH() - 2 * GAP);
  });
  const cssScale = () => zoom() * CSS_PER_PT;

  // Zooming keeps the page being read at the top, instead of drifting away.
  createEffect(
    on(cssScale, () => {
      const n = current();
      queueMicrotask(() => scrollToPage(n));
    }, { defer: true }),
  );

  function onScroll() {
    // The page being read is the last one whose top has passed a third of the way down the box.
    const line = scroller.scrollTop + scroller.clientHeight / 3;
    let n = 1;
    for (let i = 0; i < pageEls.length; i++) {
      if (pageEls[i]!.offsetTop <= line) n = i + 1;
      else break;
    }
    if (n !== current()) {
      setCurrent(n);
      setPageText(String(n));
    }
  }

  /** Scrolls only the page box, never the window around it. */
  function scrollToPage(n: number) {
    const el = pageEls[n - 1];
    if (el) scroller.scrollTop = el.offsetTop - GAP;
  }

  function goTo(n: number) {
    const d = doc();
    if (!d) return;
    const page = Math.min(d.sizes.length, Math.max(1, n));
    setCurrent(page);
    setPageText(String(page));
    scrollToPage(page);
  }

  function zoomTo(z: number) {
    setCustom(clampZoom(z));
    setMode('custom');
  }

  function onKey(e: KeyboardEvent) {
    const t = e.target as HTMLElement;
    if (t.tagName === 'INPUT' || t.tagName === 'SELECT' || t.tagName === 'TEXTAREA') return;
    const k = e.key;
    if (k === 'PageDown' || k === 'ArrowRight') goTo(current() + 1);
    else if (k === 'PageUp' || k === 'ArrowLeft') goTo(current() - 1);
    else if (k === 'Home') goTo(1);
    else if (k === 'End') goTo(doc()?.sizes.length ?? 1);
    else if (k === '+' || k === '=') zoomTo(stepZoom(zoom(), 1));
    else if (k === '-') zoomTo(stepZoom(zoom(), -1));
    else return;
    e.preventDefault();
  }

  async function search() {
    const d = doc();
    const q = query();
    if (!d) return;
    if (q.trim() === '') {
      setResult(null);
      setHitBoxes(new Map());
      return;
    }
    const mine = generation;
    setSearching(true);
    try {
      if (!items || !texts) {
        const all: TextItem[][] = [];
        for (let i = 1; i <= d.sizes.length; i++) all.push(await pageItems(d.pdf.doc, i));
        if (mine !== generation) return;
        items = all;
        texts = all.map(itemsToText);
      }
      const r = findInPages(texts, q);
      const boxes = new Map<number, Box[]>();
      for (const h of r.hits) {
        const rects = itemHits(items[h.page - 1]!, q);
        boxes.set(h.page, await Promise.all(rects.map((rect) => toViewportBox(d.pdf.doc, h.page, 1, rect))));
      }
      if (mine !== generation) return;
      setResult(r);
      setHitBoxes(boxes);
      if (r.hits[0]) goTo(r.hits[0].page);
    } finally {
      if (mine === generation) setSearching(false);
    }
  }

  const zoomChoice = () => (mode() === 'custom' ? String(custom()) : mode());
  const zoomOptions = [
    { value: 'width', label: 'Fit width' },
    { value: 'page', label: 'Fit page' },
    ...[0.5, 0.75, 1, 1.25, 1.5, 2, 3, 4].map((z) => ({ value: String(z), label: zoomLabel(z) })),
  ];

  const button = 'inline-flex min-h-11 min-w-11 items-center justify-center rounded border border-border bg-transparent px-3 text-sm font-medium text-fg transition hover:border-accent disabled:cursor-not-allowed disabled:opacity-50';
  const field = 'min-h-11 rounded border border-border bg-bg px-2 text-sm text-fg';

  return (
    <main class="mx-auto max-w-5xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="pdf-viewer" preview={Preview}>
        {copy.heroNote}
      </ToolHero>

      <div class="mt-8 space-y-4">
        <PdfFileInput id="pdf-viewer-file" onFile={(f) => void open(f)} hint="Or drop a PDF on the box, or paste one with Ctrl+V. The file is opened in this tab and is not uploaded." />

        <Show when={opening()}>
          <p class="text-sm text-muted" role="status">Opening…</p>
        </Show>

        <Show when={error()}>
          <p class="rounded border border-danger bg-danger-soft p-3 text-sm text-fg" role="alert">
            {error()}{' '}
            <Show when={error() === PASSWORD}>
              <a href={path('pdf-password')} class="text-accent underline">Open the password tool</a>
            </Show>
          </p>
        </Show>

        <Show when={doc()}>
          {(d) => (
            <div class="flex flex-wrap items-center gap-2" role="toolbar" aria-label="Page and zoom controls">
              <button type="button" class={button} aria-label="Previous page" disabled={current() <= 1} onClick={() => goTo(current() - 1)}>
                ‹
              </button>
              <input
                type="text"
                inputmode="numeric"
                aria-label="Page number"
                value={pageText()}
                onInput={(e) => setPageText(e.currentTarget.value)}
                onKeyDown={(e) => {
                  if (e.key !== 'Enter') return;
                  const n = parsePage(pageText(), d().sizes.length);
                  if (n) goTo(n);
                  else setPageText(String(current()));
                }}
                onBlur={() => setPageText(String(current()))}
                class={`${field} box-border w-14 text-center font-mono`}
              />
              <span class="text-sm text-muted">of {d().sizes.length}</span>
              <button type="button" class={button} aria-label="Next page" disabled={current() >= d().sizes.length} onClick={() => goTo(current() + 1)}>
                ›
              </button>
              <span class="mx-1 hidden h-6 w-px bg-border sm:block" aria-hidden="true" />
              <button type="button" class={button} aria-label="Zoom out" disabled={zoom() <= MIN_ZOOM} onClick={() => zoomTo(stepZoom(zoom(), -1))}>
                −
              </button>
              <select
                aria-label="Zoom"
                class={field}
                value={zoomChoice()}
                onChange={(e) => {
                  const v = e.currentTarget.value;
                  if (v === 'width' || v === 'page') setMode(v);
                  else zoomTo(Number(v));
                }}
              >
                <For each={zoomOptions}>{(o) => <option value={o.value}>{o.label}</option>}</For>
                <Show when={mode() === 'custom' && !zoomOptions.some((o) => o.value === String(custom()))}>
                  <option value={String(custom())}>{zoomLabel(custom())}</option>
                </Show>
              </select>
              <button type="button" class={button} aria-label="Zoom in" disabled={zoom() >= MAX_ZOOM} onClick={() => zoomTo(stepZoom(zoom(), 1))}>
                +
              </button>
              <span class="text-xs text-muted" aria-live="polite">{zoomLabel(zoom())}</span>
            </div>
          )}
        </Show>

        <div class="flex flex-col gap-4 lg:flex-row">
          <Show when={doc()}>
            {(d) => (
              <aside class="space-y-4 lg:w-64 lg:shrink-0">
                <form
                  class="space-y-2"
                  role="search"
                  onSubmit={(e) => {
                    e.preventDefault();
                    void search();
                  }}
                >
                  <label class="block text-sm font-medium" for="pdf-viewer-search">
                    Search the text
                  </label>
                  <div class="flex gap-2">
                    <input
                      id="pdf-viewer-search"
                      type="search"
                      value={query()}
                      onInput={(e) => setQuery(e.currentTarget.value)}
                      class={`${field} box-border w-full min-w-0`}
                    />
                    <GhostButton onClick={() => void search()} disabled={searching()}>
                      Find
                    </GhostButton>
                  </div>
                </form>
                <Show when={searching()}>
                  <p class="text-sm text-muted" role="status">Reading the text…</p>
                </Show>
                <Show when={result()}>
                  {(r) => (
                    <div class="space-y-2">
                      <p class="text-sm text-fg" role="status">
                        {r().total === 0
                          ? 'No matches. A scanned page has no text to search.'
                          : `${plural(r().total, 'match', 'matches')} on ${plural(r().hits.length, 'page', 'pages')}`}
                      </p>
                      <ul class="m-0 max-h-64 list-none space-y-1 overflow-auto p-0">
                        <For each={r().hits}>
                          {(h) => (
                            <li>
                              <button
                                type="button"
                                onClick={() => goTo(h.page)}
                                class="w-full cursor-pointer rounded border border-border bg-transparent p-2 text-start text-xs text-fg hover:border-accent"
                              >
                                <span class="font-medium">Page {h.page}</span>
                                <span class="text-muted"> · {plural(h.count, 'match', 'matches')}</span>
                                <span class="mt-1 block break-words text-muted">{h.snippets[0]}</span>
                              </button>
                            </li>
                          )}
                        </For>
                      </ul>
                    </div>
                  )}
                </Show>
                <Show when={d().outline.length > 0}>
                  <details open class="rounded border border-border p-2">
                    <summary class="cursor-pointer text-sm font-medium">Outline</summary>
                    <ul class="m-0 mt-2 max-h-80 list-none space-y-1 overflow-auto p-0">
                      <For each={d().outline}>
                        {(row) => (
                          <li style={{ 'padding-inline-start': `${row.depth * 12}px` }}>
                            <Show when={row.page} fallback={<span class="text-xs text-muted">{row.title}</span>}>
                              {(p) => (
                                <button
                                  type="button"
                                  onClick={() => goTo(p())}
                                  class="w-full cursor-pointer border-0 bg-transparent p-1 text-start text-xs text-fg hover:text-accent"
                                >
                                  {row.title} <span class="text-muted">· {p()}</span>
                                </button>
                              )}
                            </Show>
                          </li>
                        )}
                      </For>
                    </ul>
                  </details>
                </Show>
              </aside>
            )}
          </Show>

          <div
            ref={scroller}
            tabindex="0"
            aria-label="Pages"
            onScroll={onScroll}
            onKeyDown={onKey}
            class={`relative min-w-0 flex-1 overflow-auto rounded border border-border bg-bg outline-none focus-visible:ring-2 focus-visible:ring-accent ${doc() ? 'h-[75vh]' : 'h-0 border-0'}`}
            style={{ padding: `${GAP}px` }}
          >
            <Show when={doc()} keyed>
              {(d) => (
                <div class="flex flex-col" style={{ gap: `${GAP}px` }}>
                  <For each={d.sizes}>
                    {(size, i) => (
                      <PdfPage
                        doc={d.pdf.doc}
                        n={i() + 1}
                        size={size}
                        cssScale={cssScale()}
                        root={scroller}
                        ref={(el) => (pageEls[i()] = el)}
                      >
                        <For each={hitBoxes().get(i() + 1) ?? []}>
                          {(b) => (
                            <span
                              aria-hidden="true"
                              class="pointer-events-none absolute rounded-sm bg-warning opacity-40"
                              style={{
                                left: `${b.left * zoom() * CSS_PER_PT}px`,
                                top: `${b.top * zoom() * CSS_PER_PT}px`,
                                width: `${b.width * zoom() * CSS_PER_PT}px`,
                                height: `${b.height * zoom() * CSS_PER_PT}px`,
                              }}
                            />
                          )}
                        </For>
                      </PdfPage>
                    )}
                  </For>
                </div>
              )}
            </Show>
          </div>
        </div>
        <Show when={doc()}>
          <p class="text-xs text-muted">
            Keys: Page Down and Page Up, or the left and right arrows, move a page. Home and End jump to the ends. + and − zoom.
          </p>
        </Show>
      </div>
      <ToolContent route="pdf-viewer" copy={copy} />
    </main>
  );
}
