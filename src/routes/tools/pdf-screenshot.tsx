import { createMemo, createSignal, onCleanup, onMount, Show } from 'solid-js';
import { Button, SegmentedControl } from '../../lib/zen';
import ToolHero from '../../components/ToolHero';
import { PdfPage, PdfFileInput } from '../../components/PdfPage';
import { GhostButton, download } from '../../components/DesignControls';
import { Preview } from '../previews/pdf-screenshot';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { useI18n } from '../../i18n/runtime';
import { usePasteFiles, isPdf } from '../../lib/paste';
import { openPdf, pageSizes, drawPage, PdfPasswordError, type OpenPdf, type PageSize } from '@core/pdf/view/pdfjs';
import { CSS_PER_PT, fitWidth, parsePage } from '@core/pdf/view/zoom';
import { CAPTURE_PRESETS, captureSize, captureName, normalizeRect, type CapturePresetId, type Rect } from '@core/pdf/view/capture';
import copy from '../../catalogue/pdf-screenshot/copy';

/**
 * PDF Screenshot (English only; see src/catalogue).
 *
 * The page on screen is only for choosing. The PNG is drawn fresh by pdf.js at
 * the chosen sharpness, so text in a capture is as crisp as the PDF allows
 * rather than an enlarged copy of the screen. A region is drawn on its own
 * canvas, shifted into place, so capturing a corner of a page at 300 DPI never
 * allocates the whole page at 300 DPI.
 */

interface Loaded {
  name: string;
  pdf: OpenPdf;
  sizes: PageSize[];
}

const PASSWORD = 'This PDF is locked with a password. Remove the password first with Password-protect a PDF, then open it here.';
const FAILED = 'This file could not be opened as a PDF. It may be damaged, or not a PDF at all.';

export default function Tool() {
  const { path } = useI18n();
  useSeo('pdf-screenshot', copy);

  const [doc, setDoc] = createSignal<Loaded | null>(null);
  const [error, setError] = createSignal('');
  const [page, setPage] = createSignal(1);
  const [pageText, setPageText] = createSignal('1');
  const [preset, setPreset] = createSignal<CapturePresetId>('screen');
  const [region, setRegion] = createSignal<Rect | null>(null);
  /** The rectangle while the pointer is still down, in points. */
  const [dragging, setDragging] = createSignal<Rect | null>(null);
  const [boxW, setBoxW] = createSignal(600);
  const [saving, setSaving] = createSignal(false);
  let box!: HTMLDivElement;
  let start: { x: number; y: number } | null = null;
  let generation = 0;

  onCleanup(() => doc()?.pdf.close());

  async function open(file: File) {
    const mine = ++generation;
    setError('');
    try {
      const pdf = await openPdf(file);
      const sizes = await pageSizes(pdf.doc);
      if (mine !== generation) return pdf.close();
      doc()?.pdf.close();
      setDoc({ name: file.name, pdf, sizes });
      goTo(1);
    } catch (err) {
      if (mine === generation) setError(err instanceof PdfPasswordError ? PASSWORD : FAILED);
    }
  }

  usePasteFiles(isPdf, (files) => void open(files[0]!));

  onMount(() => {
    const ro = new ResizeObserver(() => setBoxW(box.clientWidth));
    ro.observe(box);
    onCleanup(() => ro.disconnect());
  });

  function goTo(n: number) {
    const count = doc()?.sizes.length ?? 1;
    const p = Math.min(count, Math.max(1, n));
    setPage(p);
    setPageText(String(p));
    setRegion(null);
  }

  const size = () => doc()?.sizes[page() - 1];
  /** Shown no larger than actual size: a bigger page only makes the drag coarser. */
  const cssScale = () => {
    const s = size();
    return s ? Math.min(1, fitWidth(s.width, boxW())) * CSS_PER_PT : 1;
  };

  const toPt = (e: PointerEvent) => {
    const r = (e.currentTarget as HTMLElement).getBoundingClientRect();
    return { x: (e.clientX - r.left) / cssScale(), y: (e.clientY - r.top) / cssScale() };
  };

  function down(e: PointerEvent) {
    if (e.button !== 0) return;
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    start = toPt(e);
    setDragging(null);
  }
  function move(e: PointerEvent) {
    const s = size();
    if (!start || !s) return;
    const p = toPt(e);
    setDragging(normalizeRect(start.x, start.y, p.x, p.y, s));
  }
  function up(e: PointerEvent) {
    const s = size();
    if (!start || !s) return;
    const p = toPt(e);
    // A click with no drag keeps the region there was; a drag replaces it.
    const r = normalizeRect(start.x, start.y, p.x, p.y, s);
    if (r) setRegion(r);
    start = null;
    setDragging(null);
  }

  const dpi = () => CAPTURE_PRESETS.find((p) => p.id === preset())!.dpi;
  const target = (): Rect | null => {
    const s = size();
    return region() ?? (s ? { x: 0, y: 0, width: s.width, height: s.height } : null);
  };
  const out = createMemo(() => {
    const t = target();
    return t ? captureSize(t, dpi()) : null;
  });

  async function save() {
    const d = doc();
    const t = target();
    const o = out();
    if (!d || !t || !o) return;
    setSaving(true);
    setError('');
    const canvas = document.createElement('canvas');
    canvas.width = o.width;
    canvas.height = o.height;
    try {
      await drawPage(d.pdf.doc, page(), canvas, o.scale, { x: t.x, y: t.y }).promise;
      const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'));
      if (!blob) throw new Error('encode');
      download(blob, captureName(d.name, page(), region() !== null));
    } catch {
      setError('This page could not be saved as a picture. Try a lower sharpness.');
    } finally {
      canvas.width = 0;
      canvas.height = 0;
      setSaving(false);
    }
  }

  const shown = () => dragging() ?? region();
  const control =
    'inline-flex min-h-11 min-w-11 cursor-pointer items-center justify-center rounded border border-border bg-transparent px-3 text-sm font-medium text-fg hover:border-accent disabled:cursor-not-allowed disabled:opacity-50';
  const field = 'min-h-11 rounded border border-border bg-bg px-2 text-sm text-fg';

  return (
    <main class="mx-auto max-w-3xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="pdf-screenshot" preview={Preview}>
        {copy.heroNote}
      </ToolHero>

      <div class="mt-8 space-y-6">
        <PdfFileInput id="pdf-screenshot-file" onFile={(f) => void open(f)} hint="Or paste one with Ctrl+V. The PDF is opened in this tab and is not uploaded." />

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
            <div class="space-y-4">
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
                    const n = parsePage(e.currentTarget.value, d().sizes.length);
                    if (n) goTo(n);
                  }}
                  onBlur={() => setPageText(String(page()))}
                  class={`${field} box-border w-14 text-center font-mono`}
                />
                <span class="text-sm text-muted">of {d().sizes.length}</span>
                <button type="button" class={control} aria-label="Next page" disabled={page() >= d().sizes.length} onClick={() => goTo(page() + 1)}>
                  ›
                </button>
              </div>

              <div>
                <label class="mb-2 block text-sm font-medium">What is the picture for?</label>
                <SegmentedControl
                  aria-label="What is the picture for?"
                  options={CAPTURE_PRESETS.map((p) => ({ value: p.id, label: p.label }))}
                  value={preset()}
                  onChange={setPreset}
                />
              </div>

              <div class="rounded border border-border bg-surface p-3 text-sm text-fg" role="status">
                <Show when={out()}>
                  {(o) => (
                    <>
                      <p class="m-0">
                        {region() ? 'Selected region' : `Whole page ${page()}`}: <strong>{o().width} × {o().height} px</strong>
                      </p>
                      <Show when={o().clamped}>
                        <p class="m-0 mt-1 text-xs text-muted">Reduced to stay inside the largest picture a browser will reliably make.</p>
                      </Show>
                    </>
                  )}
                </Show>
              </div>

              <div class="flex flex-wrap gap-2">
                <Button onClick={() => void save()} disabled={saving()}>
                  {saving() ? 'Saving…' : 'Save PNG'}
                </Button>
                <Show when={region()}>
                  <GhostButton onClick={() => setRegion(null)}>Use the whole page</GhostButton>
                </Show>
              </div>
              <p class="text-xs text-muted">Drag on the page to capture just part of it.</p>
            </div>
          )}
        </Show>

        <div ref={box} class="min-w-0">
          <Show when={doc() && size()}>
            <PdfPage
              doc={doc()!.pdf.doc}
              n={page()}
              size={size()!}
              cssScale={cssScale()}
              eager
              onPointerDown={down}
              onPointerMove={move}
              onPointerUp={up}
            >
              <div class="absolute inset-0 cursor-crosshair" style={{ 'touch-action': 'none' }} />
              <Show when={shown()}>
                {(r) => (
                  <div
                    aria-hidden="true"
                    class="pointer-events-none absolute border-2 border-dashed border-accent bg-accent-soft opacity-60"
                    style={{
                      left: `${r().x * cssScale()}px`,
                      top: `${r().y * cssScale()}px`,
                      width: `${r().width * cssScale()}px`,
                      height: `${r().height * cssScale()}px`,
                    }}
                  />
                )}
              </Show>
            </PdfPage>
          </Show>
        </div>
      </div>
      <ToolContent route="pdf-screenshot" copy={copy} />
    </main>
  );
}
