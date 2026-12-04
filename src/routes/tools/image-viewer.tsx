import { createSignal, onCleanup, onMount, Show } from 'solid-js';
import ToolHero from '../../components/ToolHero';
import { GhostButton } from '../../components/DesignControls';
import { ImagePicker, usePageDrop } from '../../components/ImagePicker';
import { Preview } from '../previews/image-viewer';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { usePasteImages } from '../../lib/paste';
import { decodeImage } from '@core/image/canvas-codec';
import { toHex } from '@core/color/palette';
import { clampPan, fileSize, fitScale, pixelAt, zoomIn, zoomLabel, zoomOut, type Pan } from '@core/image/view/zoom';
import copy from '../../catalogue/image-viewer/copy';

/** Past this a full-resolution canvas costs more memory than a phone tab has; Chrome's own canvas limit is near 268 MP. */
const MAX_PIXELS = 100_000_000;
const PAN_STEP = 40;

interface Shown {
  name: string;
  bytes: number;
  type: string;
  width: number;
  height: number;
}

interface Readout {
  x: number;
  y: number;
  hex: string;
  alpha: number;
}

/**
 * Image Viewer (English only; see src/catalogue). The picture is drawn once
 * at full resolution into a canvas, which is then only moved and scaled with
 * CSS, so zooming never re-decodes and the colour readout reads the real
 * pixel rather than a resampled one.
 */
export default function Tool() {
  useSeo('image-viewer', copy);
  const [shown, setShown] = createSignal<Shown | null>(null);
  const [scale, setScale] = createSignal(1);
  const [pan, setPan] = createSignal<Pan>({ x: 0, y: 0 });
  const [readout, setReadout] = createSignal<Readout | null>(null);
  const [error, setError] = createSignal('');
  const [busy, setBusy] = createSignal(false);
  let canvas: HTMLCanvasElement | undefined;
  let viewport: HTMLDivElement | undefined;
  let drag: { x: number; y: number; pan: Pan } | null = null;
  let run = 0;

  const viewSize = () => ({ w: viewport?.clientWidth ?? 600, h: viewport?.clientHeight ?? 400 });

  function apply(nextScale: number, nextPan: Pan) {
    const s = shown();
    if (!s) return;
    const v = viewSize();
    setScale(nextScale);
    setPan(clampPan(nextPan, s.width * nextScale, s.height * nextScale, v.w, v.h));
  }

  const fit = () => {
    const s = shown();
    if (s) apply(fitScale(s.width, s.height, viewSize().w, viewSize().h), { x: 0, y: 0 });
  };

  /** Zoom keeping the point under (cx, cy) in the view still. */
  function zoomAround(next: number, cx = viewSize().w / 2, cy = viewSize().h / 2) {
    const k = next / scale();
    apply(next, { x: cx - (cx - pan().x) * k, y: cy - (cy - pan().y) * k });
  }

  async function accept(file: File) {
    const mine = ++run;
    setError('');
    setReadout(null);
    setBusy(true);
    try {
      const image = await decodeImage(file);
      try {
        if (mine !== run) return;
        if (image.width * image.height > MAX_PIXELS) {
          setShown(null);
          setError(`This image is ${image.width} × ${image.height}, over ${MAX_PIXELS / 1_000_000} megapixels, which is more than this page can hold in memory to view. Make a smaller copy with the resizer first.`);
          return;
        }
        canvas!.width = image.width;
        canvas!.height = image.height;
        const ctx = canvas!.getContext('2d', { willReadFrequently: true });
        if (!ctx) throw new Error('no canvas');
        ctx.clearRect(0, 0, image.width, image.height);
        ctx.drawImage(image.bitmap, 0, 0);
      } finally {
        image.close();
      }
      const ext = file.name.includes('.') ? file.name.split('.').pop()!.toUpperCase() : '';
      setShown({ name: file.name, bytes: file.size, type: file.type ? file.type.replace('image/', '').toUpperCase() : ext, width: canvas!.width, height: canvas!.height });
      fit();
    } catch {
      if (mine === run) setError(`${file.name} could not be opened as an image. It may be damaged, or in a format this browser cannot decode.`);
    } finally {
      if (mine === run) setBusy(false);
    }
  }
  usePasteImages((files) => void accept(files[0]!));
  const over = usePageDrop((files) => void accept(files[0]!));

  onMount(() => {
    const ro = new ResizeObserver(() => apply(scale(), pan()));
    if (viewport) ro.observe(viewport);
    onCleanup(() => ro.disconnect());
  });

  function local(e: PointerEvent | WheelEvent) {
    const box = viewport!.getBoundingClientRect();
    return { x: e.clientX - box.left, y: e.clientY - box.top };
  }

  function read(e: PointerEvent) {
    const s = shown();
    if (!s) return;
    const p = local(e);
    const px = pixelAt(p.x, p.y, pan(), scale(), s.width, s.height);
    if (!px) return setReadout(null);
    const d = canvas!.getContext('2d', { willReadFrequently: true })!.getImageData(px.x, px.y, 1, 1).data;
    setReadout({ x: px.x, y: px.y, hex: toHex({ r: d[0]!, g: d[1]!, b: d[2]! }), alpha: Math.round((d[3]! / 255) * 100) });
  }

  function onKey(e: KeyboardEvent) {
    if (!shown()) return;
    const moves: Record<string, [number, number]> = { ArrowLeft: [PAN_STEP, 0], ArrowRight: [-PAN_STEP, 0], ArrowUp: [0, PAN_STEP], ArrowDown: [0, -PAN_STEP] };
    const m = moves[e.key];
    if (m) apply(scale(), { x: pan().x + m[0], y: pan().y + m[1] });
    else if (e.key === '+' || e.key === '=') zoomAround(zoomIn(scale()));
    else if (e.key === '-') zoomAround(zoomOut(scale()));
    else if (e.key === '0') fit();
    else if (e.key === '1') zoomAround(1);
    else return;
    e.preventDefault();
  }

  return (
    <main class="mx-auto max-w-4xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="image-viewer" preview={Preview}>
        {copy.heroNote}
      </ToolHero>

      <div class="mt-8 space-y-4">
        <ImagePicker
          id="image-viewer-file"
          label="Image"
          over={over()}
          onFile={(f) => void accept(f)}
          hint="Or drop or paste an image. JPEG, PNG, WebP, GIF, AVIF, BMP, SVG and iPhone HEIC all open. It is read here and never uploaded."
        />
        <Show when={busy()}>
          <p class="text-sm text-muted" role="status">Opening…</p>
        </Show>
        <Show when={error()}>
          <p class="rounded border border-danger bg-danger-soft p-3 text-sm text-fg" role="alert">{error()}</p>
        </Show>

        <Show when={shown()}>
          {(s) => (
            <div class="space-y-3">
              <p class="m-0 text-sm text-muted">
                <span class="break-all font-medium text-fg">{s().name}</span> · {s().width} × {s().height} pixels · {fileSize(s().bytes)}
                {s().type ? ` · ${s().type}` : ''}
              </p>
              <div class="flex flex-wrap items-center gap-2">
                <GhostButton onClick={fit}>Fit</GhostButton>
                <GhostButton onClick={() => zoomAround(1)}>100%</GhostButton>
                <button type="button" aria-label="Zoom out" onClick={() => zoomAround(zoomOut(scale()))} class="inline-flex min-h-11 min-w-11 items-center justify-center rounded border border-border bg-transparent text-lg font-medium text-fg transition hover:border-accent">
                  −
                </button>
                <button type="button" aria-label="Zoom in" onClick={() => zoomAround(zoomIn(scale()))} class="inline-flex min-h-11 min-w-11 items-center justify-center rounded border border-border bg-transparent text-lg font-medium text-fg transition hover:border-accent">
                  +
                </button>
                <output class="ms-1 font-mono text-sm text-fg" aria-label="Zoom">
                  {zoomLabel(scale())}
                </output>
              </div>
            </div>
          )}
        </Show>

        <div
          ref={viewport}
          tabindex={shown() ? 0 : -1}
          role="img"
          aria-label={shown() ? `${shown()!.name}. Arrow keys move, plus and minus zoom, 0 fits, 1 shows 100%.` : 'No image open'}
          classList={{ hidden: !shown() }}
          class="relative h-[min(70vh,36rem)] w-full cursor-grab touch-none select-none overflow-hidden rounded border border-border outline-none focus-visible:ring-2 focus-visible:ring-accent"
          style={{
            // A checkerboard from the theme's own colours, so transparency shows in light and dark.
            'background-color': 'var(--zen-color-background)',
            'background-image':
              'linear-gradient(45deg, var(--zen-color-muted) 25%, transparent 25%, transparent 75%, var(--zen-color-muted) 75%), linear-gradient(45deg, var(--zen-color-muted) 25%, transparent 25%, transparent 75%, var(--zen-color-muted) 75%)',
            'background-size': '16px 16px',
            'background-position': '0 0, 8px 8px',
          }}
          onKeyDown={onKey}
          onWheel={(e) => {
            if (!shown()) return;
            e.preventDefault();
            const p = local(e);
            zoomAround(e.deltaY < 0 ? zoomIn(scale()) : zoomOut(scale()), p.x, p.y);
          }}
          onPointerDown={(e) => {
            viewport!.setPointerCapture(e.pointerId);
            drag = { x: e.clientX, y: e.clientY, pan: pan() };
          }}
          onPointerMove={(e) => {
            if (drag) apply(scale(), { x: drag.pan.x + e.clientX - drag.x, y: drag.pan.y + e.clientY - drag.y });
            read(e);
          }}
          onPointerUp={() => (drag = null)}
          onPointerCancel={() => (drag = null)}
          onPointerLeave={() => setReadout(null)}
        >
          <canvas
            ref={canvas}
            class="pointer-events-none absolute left-0 top-0 origin-top-left"
            style={{
              transform: `translate(${pan().x}px, ${pan().y}px) scale(${scale()})`,
              'image-rendering': scale() >= 2 ? 'pixelated' : 'auto',
            }}
          />
        </div>

        <Show when={shown()}>
          <div class="flex min-h-8 flex-wrap items-center gap-3 text-sm" aria-live="off">
            <Show when={readout()} fallback={<span class="text-muted">Point at the image to read a pixel’s colour.</span>}>
              {(r) => (
                <>
                  <span class="inline-block h-6 w-6 shrink-0 rounded border border-border" style={{ 'background-color': r().hex }} />
                  <output class="font-mono text-fg" aria-label="Pixel under the pointer">
                    {r().hex} · x {r().x}, y {r().y} · alpha {r().alpha}%
                  </output>
                </>
              )}
            </Show>
          </div>
        </Show>
      </div>
      <ToolContent route="image-viewer" copy={copy} />
    </main>
  );
}
