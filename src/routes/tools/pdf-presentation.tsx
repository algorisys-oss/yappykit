import { createMemo, createSignal, onCleanup, onMount, Show } from 'solid-js';
import { Button } from '../../lib/zen';
import ToolHero from '../../components/ToolHero';
import { PdfPage, PdfFileInput } from '../../components/PdfPage';
import { Preview } from '../previews/pdf-presentation';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { useI18n } from '../../i18n/runtime';
import { usePasteFiles, isPdf } from '../../lib/paste';
import { openPdf, pageSizes, PdfPasswordError, type OpenPdf, type PageSize } from '@core/pdf/view/pdfjs';
import { CSS_PER_PT, fitPage, fitWidth } from '@core/pdf/view/zoom';
import { keyAction, clickAction, applyAction, formatElapsed, type DeckAction } from '@core/pdf/view/deck';
import copy from '../../catalogue/pdf-presentation/copy';

/**
 * PDF Presentation (English only; see src/catalogue).
 *
 * One slide on screen at a time, drawn to fit the screen. Only that slide has
 * a canvas; moving on redraws the same one, so a long deck costs one page of
 * memory. Where the browser will not go full screen (an iPhone, for one) the
 * slides fill the window instead, and the page says so rather than failing.
 *
 * No presenter view in a second window: drawing pages there needs its own
 * copy of the document and a channel to keep the two in step, which is more
 * moving parts than this tool is worth.
 */

interface Deck {
  name: string;
  pdf: OpenPdf;
  sizes: PageSize[];
}

const PASSWORD = 'This PDF is locked with a password. Remove the password first with Password-protect a PDF, then open it here.';
const FAILED = 'This file could not be opened as a PDF. It may be damaged, or not a PDF at all.';

export default function Tool() {
  const { path } = useI18n();
  useSeo('pdf-presentation', copy);

  const [deck, setDeck] = createSignal<Deck | null>(null);
  const [error, setError] = createSignal('');
  const [page, setPage] = createSignal(1);
  const [presenting, setPresenting] = createSignal(false);
  /** True when the slides fill the window because full screen was not available. */
  const [windowed, setWindowed] = createSignal(false);
  const [started, setStarted] = createSignal(0);
  const [now, setNow] = createSignal(0);
  const [stageW, setStageW] = createSignal(1);
  const [stageH, setStageH] = createSignal(1);
  const [previewW, setPreviewW] = createSignal(600);
  let stage!: HTMLDivElement;
  let previewBox!: HTMLDivElement;
  let generation = 0;
  let tick: ReturnType<typeof setInterval> | undefined;

  const canFullscreen = () => typeof document !== 'undefined' && document.fullscreenEnabled === true && typeof stage?.requestFullscreen === 'function';

  onCleanup(() => {
    clearInterval(tick);
    deck()?.pdf.close();
  });

  async function open(file: File) {
    const mine = ++generation;
    setError('');
    try {
      const pdf = await openPdf(file);
      const sizes = await pageSizes(pdf.doc);
      if (mine !== generation) return pdf.close();
      deck()?.pdf.close();
      setDeck({ name: file.name, pdf, sizes });
      setPage(1);
    } catch (err) {
      if (mine === generation) setError(err instanceof PdfPasswordError ? PASSWORD : FAILED);
    }
  }

  usePasteFiles(isPdf, (files) => void open(files[0]!));

  onMount(() => {
    const ro = new ResizeObserver(() => {
      setStageW(stage.clientWidth || window.innerWidth);
      setStageH(stage.clientHeight || window.innerHeight);
      setPreviewW(previewBox.clientWidth);
    });
    ro.observe(stage);
    ro.observe(previewBox);
    const onFs = () => {
      if (!document.fullscreenElement && !windowed()) stop();
    };
    document.addEventListener('fullscreenchange', onFs);
    document.addEventListener('keydown', onKey);
    onCleanup(() => {
      ro.disconnect();
      document.removeEventListener('fullscreenchange', onFs);
      document.removeEventListener('keydown', onKey);
    });
  });

  function act(a: DeckAction) {
    const d = deck();
    if (d) setPage(applyAction(page(), a, d.sizes.length));
  }

  function onKey(e: KeyboardEvent) {
    if (!presenting()) return;
    if (e.key === 'Escape') {
      // Full screen exits on Escape by itself; the window fallback needs telling.
      if (windowed()) stop();
      return;
    }
    const a = keyAction(e.key);
    if (!a) return;
    e.preventDefault();
    act(a);
  }

  async function start() {
    if (!deck()) return;
    setStarted(Date.now());
    setNow(Date.now());
    clearInterval(tick);
    tick = setInterval(() => setNow(Date.now()), 1000);
    setPresenting(true);
    if (canFullscreen()) {
      try {
        setWindowed(false);
        await stage.requestFullscreen();
        return;
      } catch {
        // Refused (an iframe without permission, say): fall through to the window.
      }
    }
    setWindowed(true);
  }

  function stop() {
    clearInterval(tick);
    setPresenting(false);
    setWindowed(false);
    if (document.fullscreenElement) void document.exitFullscreen();
  }

  const size = () => deck()?.sizes[page() - 1];
  /** Slides fit the stage whole; the bar at the foot takes its own strip. */
  const slideScale = createMemo(() => {
    const s = size();
    return s ? fitPage(s.width, s.height, stageW(), Math.max(1, stageH() - (windowed() ? 76 : 48))) * CSS_PER_PT : 1;
  });
  const previewScale = () => {
    const s = deck()?.sizes[0];
    return s ? Math.min(fitWidth(s.width, previewW()), 1) * CSS_PER_PT : 1;
  };

  const control =
    'inline-flex min-h-11 min-w-11 cursor-pointer items-center justify-center rounded border border-border bg-surface px-3 text-sm font-medium text-fg hover:border-accent disabled:cursor-not-allowed disabled:opacity-50';

  return (
    <main class="mx-auto max-w-3xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="pdf-presentation" preview={Preview}>
        {copy.heroNote}
      </ToolHero>

      <div class="mt-8 space-y-6">
        <PdfFileInput id="pdf-presentation-file" onFile={(f) => void open(f)} hint="Or paste one with Ctrl+V. The deck is opened in this tab and is not uploaded." />

        <Show when={error()}>
          <p class="rounded border border-danger bg-danger-soft p-3 text-sm text-fg" role="alert">
            {error()}{' '}
            <Show when={error() === PASSWORD}>
              <a href={path('pdf-password')} class="text-accent underline">Open the password tool</a>
            </Show>
          </p>
        </Show>

        <Show when={deck()}>
          {(d) => (
            <div class="space-y-3">
              <p class="text-sm text-fg" role="status">
                {d().name}: {d().sizes.length} {d().sizes.length === 1 ? 'slide' : 'slides'}
              </p>
              <div class="flex flex-wrap items-center gap-3">
                <Button onClick={() => void start()}>{page() > 1 ? `Start presentation at slide ${page()}` : 'Start presentation'}</Button>
                <Show when={page() > 1}>
                  <button type="button" class={control} onClick={() => setPage(1)}>
                    Back to slide 1
                  </button>
                </Show>
              </div>
              <p class="text-xs text-muted">
                Next: Right arrow, Down arrow, Space, Page Down, Enter or a click. Back: Left arrow, Up arrow, Page Up, Backspace or a click on the left quarter of the
                screen. Home and End jump to the first and last slide. Esc stops.
              </p>
            </div>
          )}
        </Show>

        <div ref={previewBox} class="min-w-0">
          <Show when={deck() && !presenting()}>
            <PdfPage doc={deck()!.pdf.doc} n={1} size={deck()!.sizes[0]!} cssScale={previewScale()} eager />
          </Show>
        </div>
      </div>

      <div
        ref={stage}
        class={presenting() ? 'fixed inset-0 z-50 flex flex-col bg-bg text-fg' : 'hidden'}
        onClick={(e) => {
          const r = stage.getBoundingClientRect();
          act(clickAction(e.clientX - r.left, r.width));
        }}
      >
        <Show when={presenting() && deck()}>
          {(d) => (
            <>
              <div class="grid min-h-0 flex-1 cursor-pointer place-items-center overflow-hidden">
                <PdfPage doc={d().pdf.doc} n={page()} size={size()!} cssScale={slideScale()} eager />
              </div>
              <div class="flex h-12 shrink-0 items-center justify-between gap-3 px-4 text-sm" onClick={(e) => e.stopPropagation()}>
                <span class="font-mono" aria-live="polite">
                  {page()} / {d().sizes.length}
                </span>
                <span class="font-mono text-muted" aria-label="Time since the start">
                  {formatElapsed(now() - started())}
                </span>
                <div class="flex gap-2">
                  <button type="button" class={control} aria-label="Previous slide" disabled={page() <= 1} onClick={() => act('prev')}>
                    ‹
                  </button>
                  <button type="button" class={control} aria-label="Next slide" disabled={page() >= d().sizes.length} onClick={() => act('next')}>
                    ›
                  </button>
                  <button type="button" class={control} onClick={stop}>
                    Stop
                  </button>
                </div>
              </div>
              <Show when={windowed()}>
                <p class="m-0 px-4 pb-2 text-xs text-muted">This browser cannot go full screen here, so the slides fill the window. Press Esc or Stop to finish.</p>
              </Show>
            </>
          )}
        </Show>
      </div>
      <ToolContent route="pdf-presentation" copy={copy} />
    </main>
  );
}
