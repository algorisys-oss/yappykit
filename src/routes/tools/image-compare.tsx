import { createEffect, createSignal, on, onCleanup, Show } from 'solid-js';
import { SegmentedControl } from '../../lib/zen';
import ToolHero from '../../components/ToolHero';
import { GhostButton, download } from '../../components/DesignControls';
import { ImagePicker, usePageDrop, canvasOf, blobOf } from '../../components/ImagePicker';
import { Preview } from '../previews/image-compare';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { usePasteImages } from '../../lib/paste';
import { decodeImage, type DecodedImage } from '@core/image/canvas-codec';
import { runOnce, workerOrNull } from '@core/workers/once';
import { diffPixels, diffSummary, planCompare, type DiffRequest, type DiffResult, type SizeMode } from '@core/image/compare/diff';
import { fileSize } from '@core/image/view/zoom';
import copy from '../../catalogue/image-compare/copy';

type View = 'diff' | 'slider' | 'side';

interface Loaded {
  name: string;
  bytes: number;
  image: DecodedImage;
}

interface Outcome {
  summary: string;
  differing: number;
  width: number;
  height: number;
  /** Object URLs of A and B at the compared size, and of the highlight. */
  a: string;
  b: string;
  diff: string;
  diffBlob: Blob;
}

/** Re-encoding noise: a JPEG round trip moves values by a few levels without a visible change. */
const LOOSE = 10;

const makeWorker = workerOrNull(() => new Worker(new URL('../../core/image/compare/diff.worker.ts', import.meta.url), { type: 'module' }));

/**
 * Image Compare (English only; see src/catalogue). Both images are drawn to
 * canvases at one planned size on this page, and the pixel count runs in a
 * worker. Different sizes are never guessed at: the page says so and the
 * visitor picks the overlap or a scaled match.
 */
export default function Tool() {
  useSeo('image-compare', copy);
  const [a, setA] = createSignal<Loaded | null>(null);
  const [b, setB] = createSignal<Loaded | null>(null);
  const [mode, setMode] = createSignal<SizeMode>('overlap');
  const [tolerance, setTolerance] = createSignal<'0' | '10'>('0');
  const [view, setView] = createSignal<View>('diff');
  const [wipe, setWipe] = createSignal(50);
  const [busy, setBusy] = createSignal(false);
  const [error, setError] = createSignal('');
  const [outcome, setOutcome] = createSignal<Outcome | null>(null);
  let run = 0;
  let abort: AbortController | null = null;

  const dropOutcome = () => {
    const o = outcome();
    if (o) [o.a, o.b, o.diff].forEach((u) => URL.revokeObjectURL(u));
    setOutcome(null);
  };
  onCleanup(() => {
    abort?.abort();
    dropOutcome();
    a()?.image.close();
    b()?.image.close();
  });

  async function load(file: File, slot: 'a' | 'b') {
    setError('');
    try {
      const image = await decodeImage(file);
      const loaded = { name: file.name, bytes: file.size, image };
      if (slot === 'a') {
        a()?.image.close();
        setA(loaded);
      } else {
        b()?.image.close();
        setB(loaded);
      }
    } catch {
      setError(`${file.name} could not be read as an image. It may be damaged, or in a format this browser cannot open.`);
    }
  }

  // A paste or drop fills the first empty slot; two dropped files fill both.
  const intake = (files: File[]) => {
    if (files.length >= 2) {
      void load(files[0]!, 'a');
      void load(files[1]!, 'b');
    } else if (files[0]) void load(files[0], a() && !b() ? 'b' : 'a');
  };
  usePasteImages(intake);
  const over = usePageDrop(intake);

  const sameSize = () => {
    const x = a();
    const y = b();
    return !x || !y || (x.image.width === y.image.width && x.image.height === y.image.height);
  };

  async function compare() {
    const x = a();
    const y = b();
    if (!x || !y) return;
    const mine = ++run;
    abort?.abort();
    abort = new AbortController();
    setBusy(true);
    setError('');
    try {
      const plan = planCompare(x.image.width, x.image.height, y.image.width, y.image.height, mode());
      // Overlap mode draws both at 1:1 from the top left; only the pixel cap shrinks them, by the same factor each.
      const sx = plan.scaleB ? 1 : plan.width / Math.min(x.image.width, y.image.width);
      const sy = plan.scaleB ? 1 : plan.height / Math.min(x.image.height, y.image.height);
      const drawA = canvasOf(x.image.bitmap, plan.scaleB ? plan.width : Math.ceil(x.image.width * sx), plan.scaleB ? plan.height : Math.ceil(x.image.height * sy));
      const drawB = canvasOf(y.image.bitmap, plan.scaleB ? plan.width : Math.ceil(y.image.width * sx), plan.scaleB ? plan.height : Math.ceil(y.image.height * sy));
      const pa = drawA.getContext('2d')!.getImageData(0, 0, plan.width, plan.height);
      const pb = drawB.getContext('2d')!.getImageData(0, 0, plan.width, plan.height);
      const [urlA, urlB] = await Promise.all([crop(drawA, plan.width, plan.height), crop(drawB, plan.width, plan.height)]);
      const req: DiffRequest = {
        a: { data: pa.data, width: plan.width, height: plan.height },
        b: { data: pb.data, width: plan.width, height: plan.height },
        tolerance: Number(tolerance()),
      };
      const result = await runOnce<DiffRequest, DiffResult>(makeWorker, req, {
        transfer: [pa.data.buffer, pb.data.buffer],
        signal: abort.signal,
        fallback: diffPixels,
      });
      const maskCanvas = document.createElement('canvas');
      maskCanvas.width = result.width;
      maskCanvas.height = result.height;
      maskCanvas.getContext('2d')!.putImageData(new ImageData(new Uint8ClampedArray(result.mask), result.width, result.height), 0, 0);
      const diffBlob = await blobOf(maskCanvas);
      if (mine !== run) {
        [urlA, urlB].forEach((u) => URL.revokeObjectURL(u));
        return;
      }
      dropOutcome();
      setOutcome({
        summary: diffSummary(result.differing, result.total),
        differing: result.differing,
        width: result.width,
        height: result.height,
        a: urlA,
        b: urlB,
        diff: URL.createObjectURL(diffBlob),
        diffBlob,
      });
    } catch (err) {
      if (mine === run && !(err instanceof Error && err.message === 'Cancelled')) {
        setError('The comparison could not finish. The images may be too large for this device; try smaller copies.');
      }
    } finally {
      if (mine === run) setBusy(false);
    }
  }

  /** The compared area of a work canvas, as an object URL for the views. */
  async function crop(source: HTMLCanvasElement, w: number, h: number): Promise<string> {
    if (source.width === w && source.height === h) return URL.createObjectURL(await blobOf(source));
    const out = document.createElement('canvas');
    out.width = w;
    out.height = h;
    out.getContext('2d')!.drawImage(source, 0, 0);
    return URL.createObjectURL(await blobOf(out));
  }

  createEffect(on([a, b, mode, tolerance], () => void compare()));

  const meta = (l: Loaded) => `${l.image.width} × ${l.image.height} px · ${fileSize(l.bytes)}`;

  const surface = 'relative w-full select-none overflow-hidden rounded border border-border bg-bg';
  let wipeBox: HTMLDivElement | undefined;
  const wipeTo = (e: PointerEvent) => {
    const box = wipeBox!.getBoundingClientRect();
    setWipe(Math.round(Math.min(100, Math.max(0, ((e.clientX - box.left) / box.width) * 100))));
  };

  return (
    <main class="mx-auto max-w-3xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="image-compare" preview={Preview}>
        {copy.heroNote}
      </ToolHero>

      <div class="mt-8 space-y-6">
        <div class="grid grid-cols-[minmax(0,1fr)] gap-4 sm:grid-cols-2">
          <div class="min-w-0">
            <ImagePicker id="image-compare-a" label="First image" over={over()} onFile={(f) => void load(f, 'a')} />
            <Show when={a()}>{(l) => <p class="mt-2 break-all text-xs text-muted">{l().name} · {meta(l())}</p>}</Show>
          </div>
          <div class="min-w-0">
            <ImagePicker id="image-compare-b" label="Second image" over={over()} onFile={(f) => void load(f, 'b')} />
            <Show when={b()}>{(l) => <p class="mt-2 break-all text-xs text-muted">{l().name} · {meta(l())}</p>}</Show>
          </div>
        </div>
        <p class="text-xs text-muted">Or drop or paste images: the first fills the first empty slot. Both are read on this device and never uploaded.</p>

        <Show when={error()}>
          <p class="rounded border border-danger bg-danger-soft p-3 text-sm text-fg" role="alert">{error()}</p>
        </Show>

        <Show when={a() && b()}>
          <div class="space-y-4">
            <Show when={!sameSize()}>
              <div class="space-y-3 rounded border border-warning bg-warning-soft p-3 text-sm text-fg">
                <p class="m-0">
                  These images are different sizes, {a()!.image.width} × {a()!.image.height} and {b()!.image.width} × {b()!.image.height}, so they cannot be
                  matched pixel for pixel as they are. Choose how to compare them.
                </p>
                <SegmentedControl
                  aria-label="Different sizes"
                  value={mode()}
                  onChange={setMode}
                  options={[
                    { value: 'overlap', label: 'Shared area only' },
                    { value: 'scale', label: 'Scale second to match' },
                  ]}
                />
              </div>
            </Show>
            <div class="flex flex-wrap items-center gap-x-6 gap-y-3">
              <div>
                <p class="mb-1 text-sm font-medium">What counts as a change</p>
                <SegmentedControl
                  aria-label="What counts as a change"
                  value={tolerance()}
                  onChange={setTolerance}
                  options={[
                    { value: '0', label: 'Any change' },
                    { value: '10', label: `Ignore shifts up to ${LOOSE} levels` },
                  ]}
                />
              </div>
              <div>
                <p class="mb-1 text-sm font-medium">View</p>
                <SegmentedControl
                  aria-label="View"
                  value={view()}
                  onChange={setView}
                  options={[
                    { value: 'diff', label: 'Difference' },
                    { value: 'slider', label: 'Slider' },
                    { value: 'side', label: 'Side by side' },
                  ]}
                />
              </div>
            </div>
          </div>
        </Show>

        <Show when={busy() && !outcome()}>
          <p class="text-sm text-muted" role="status">Comparing…</p>
        </Show>

        <Show when={outcome()}>
          {(o) => (
            <section class="space-y-3" aria-label="Comparison">
              <p
                class={`rounded border p-3 text-sm text-fg ${o().differing === 0 ? 'border-success bg-success-soft' : 'border-border bg-surface'}`}
                role="status"
              >
                <strong>{o().summary}</strong>
                <span class="text-muted">
                  {' '}
                  Compared at {o().width} × {o().height} px
                  {!sameSize() ? (mode() === 'scale' ? ', with the second image scaled to the first' : ', the area both images share from the top-left corner') : ''}.
                </span>
              </p>

              <Show when={view() === 'diff'}>
                <div class="space-y-2">
                  <img src={o().diff} alt="Changed pixels in red over a faded copy of the first image" class={`${surface} block`} style={{ 'image-rendering': o().width < 400 ? 'pixelated' : 'auto' }} />
                  <div class="flex flex-wrap items-center gap-3">
                    <GhostButton onClick={() => download(o().diffBlob, 'difference.png', 'image/png')}>Download the difference image</GhostButton>
                    <span class="text-xs text-muted">Red marks every pixel that changed.</span>
                  </div>
                </div>
              </Show>

              <Show when={view() === 'slider'}>
                <div class="space-y-2">
                  <div
                    ref={wipeBox}
                    class={`${surface} cursor-ew-resize touch-none`}
                    onPointerDown={(e) => {
                      wipeBox!.setPointerCapture(e.pointerId);
                      wipeTo(e);
                    }}
                    onPointerMove={(e) => {
                      if (wipeBox!.hasPointerCapture(e.pointerId)) wipeTo(e);
                    }}
                  >
                    <img src={o().a} alt="First image" class="pointer-events-none block w-full" draggable={false} style={{ 'image-rendering': o().width < 400 ? 'pixelated' : 'auto' }} />
                    <img
                      src={o().b}
                      alt="Second image"
                      class="pointer-events-none absolute inset-0 block h-full w-full"
                      draggable={false}
                      style={{ 'clip-path': `inset(0 0 0 ${wipe()}%)`, 'image-rendering': o().width < 400 ? 'pixelated' : 'auto' }}
                    />
                    <span class="pointer-events-none absolute inset-y-0 w-0.5 bg-accent" style={{ left: `${wipe()}%` }} />
                  </div>
                  <label class="block text-sm font-medium" for="image-compare-wipe">
                    Wipe position: first image on the left, second on the right
                  </label>
                  <input
                    id="image-compare-wipe"
                    type="range"
                    min="0"
                    max="100"
                    value={wipe()}
                    onInput={(e) => setWipe(Number(e.currentTarget.value))}
                    class="box-border w-full accent-[var(--zen-color-primary)]"
                  />
                </div>
              </Show>

              <Show when={view() === 'side'}>
                <div class="grid grid-cols-[minmax(0,1fr)] gap-3 sm:grid-cols-2">
                  <figure class="m-0 min-w-0">
                    <img src={o().a} alt="First image" class={`${surface} block`} style={{ 'image-rendering': o().width < 400 ? 'pixelated' : 'auto' }} />
                    <figcaption class="mt-1 text-xs text-muted">First</figcaption>
                  </figure>
                  <figure class="m-0 min-w-0">
                    <img src={o().b} alt="Second image" class={`${surface} block`} style={{ 'image-rendering': o().width < 400 ? 'pixelated' : 'auto' }} />
                    <figcaption class="mt-1 text-xs text-muted">Second</figcaption>
                  </figure>
                </div>
              </Show>
            </section>
          )}
        </Show>
      </div>
      <ToolContent route="image-compare" copy={copy} />
    </main>
  );
}
