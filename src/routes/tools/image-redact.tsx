import { createSignal, For, Index, onCleanup, Show } from 'solid-js';
import { Button, SegmentedControl } from '../../lib/zen';
import ToolHero from '../../components/ToolHero';
import { GhostButton } from '../../components/DesignControls';
import { ImagePicker, usePageDrop, canvasOf, blobOf } from '../../components/ImagePicker';
import { Preview } from '../previews/image-redact';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { usePasteImages } from '../../lib/paste';
import { decodeImage, type DecodedImage } from '@core/image/canvas-codec';
import { runOnce, workerOrNull } from '@core/workers/once';
import { rectFromDrag, isDegenerate, toPixels, type Point, type Rect } from '@core/redact/regions';
import { redactedName } from '@core/redact/apply';
import { fromPixels, newBox, nudge, paintRegions, type PaintRequest, type RedactStyle } from '@core/image/redact/paint';
import { fileSize } from '@core/image/view/zoom';
import copy from '../../catalogue/image-redact/copy';

/** Same cap as the resizer: past this a canvas of the whole photo will not fit in a phone tab's memory. */
const MAX_DIMENSION = 8000;
/** One keyboard step, as a share of the image: a hundredth, or a tenth with Alt. */
const STEP = 0.01;

const makeWorker = workerOrNull(() => new Worker(new URL('../../core/image/redact/paint.worker.ts', import.meta.url), { type: 'module' }));

const STYLES: { value: RedactStyle; label: string }[] = [
  { value: 'solid', label: 'Solid black' },
  { value: 'pixelate', label: 'Pixelate' },
  { value: 'blur', label: 'Blur' },
];

/**
 * Image Redact (English only; see src/catalogue). Boxes are fractions of the
 * image (core/redact/regions), drawn by dragging, added with a button, moved
 * and sized with the arrow keys, or typed in pixels. The paint runs in a
 * worker on the full-resolution pixels, and the result is a new file encoded
 * from those pixels, so the original's metadata does not come along.
 */
export default function Tool() {
  useSeo('image-redact', copy);
  const [image, setImage] = createSignal<DecodedImage | null>(null);
  const [file, setFile] = createSignal<File | null>(null);
  const [previewUrl, setPreviewUrl] = createSignal('');
  const [boxes, setBoxes] = createSignal<Rect[]>([]);
  const [style, setStyle] = createSignal<RedactStyle>('solid');
  const [drag, setDrag] = createSignal<{ start: Point; current: Point } | null>(null);
  const [result, setResult] = createSignal<{ url: string; name: string; bytes: number; w: number; h: number; count: number; type: string } | null>(null);
  const [error, setError] = createSignal('');
  const [busy, setBusy] = createSignal(false);
  let surface: HTMLDivElement | undefined;

  const clearResult = () => {
    const r = result();
    if (r) URL.revokeObjectURL(r.url);
    setResult(null);
  };
  onCleanup(() => {
    clearResult();
    image()?.close();
    if (previewUrl()) URL.revokeObjectURL(previewUrl());
  });

  async function accept(f: File) {
    clearResult();
    setError('');
    try {
      const decoded = await decodeImage(f);
      if (decoded.width > MAX_DIMENSION || decoded.height > MAX_DIMENSION) {
        decoded.close();
        setError(`This image is ${decoded.width} × ${decoded.height}. Images up to ${MAX_DIMENSION} pixels on each side can be redacted here; make a smaller copy with the resizer first.`);
        return;
      }
      image()?.close();
      if (previewUrl()) URL.revokeObjectURL(previewUrl());
      // The preview is drawn from the decoded pixels, so HEIC, which no <img> shows, previews too.
      const url = URL.createObjectURL(await blobOf(canvasOf(decoded.bitmap, decoded.width, decoded.height)));
      // The file and preview first: the view below renders as soon as there is an image.
      setFile(f);
      setPreviewUrl(url);
      setBoxes([]);
      setImage(decoded);
    } catch {
      setError(`${f.name} could not be read as an image. It may be damaged, or in a format this browser cannot open.`);
    }
  }
  usePasteImages((files) => void accept(files[0]!));
  const over = usePageDrop((files) => void accept(files[0]!));

  const change = (next: Rect[]) => {
    clearResult();
    setBoxes(next);
  };
  const setBox = (i: number, r: Rect) => change(boxes().map((b, j) => (j === i ? r : b)));
  const removeBox = (i: number) => change(boxes().filter((_, j) => j !== i));

  const pointFrom = (e: PointerEvent): Point => {
    const box = surface!.getBoundingClientRect();
    return { x: (e.clientX - box.left) / box.width, y: (e.clientY - box.top) / box.height };
  };

  const live = () => {
    const d = drag();
    return d ? rectFromDrag(d.start, d.current) : null;
  };

  const px = (r: Rect) => {
    const img = image()!;
    return toPixels(r, img.width, img.height);
  };

  function onBoxKey(i: number, e: KeyboardEvent) {
    if (e.key === 'Delete' || e.key === 'Backspace') {
      e.preventDefault();
      removeBox(i);
      return;
    }
    if (!e.key.startsWith('Arrow')) return;
    e.preventDefault();
    setBox(i, nudge(boxes()[i]!, e.key, e.shiftKey, e.altKey ? STEP * 10 : STEP));
  }

  function setField(i: number, field: 'x' | 'y' | 'w' | 'h', raw: string) {
    const n = Number(raw);
    const img = image();
    if (!img || raw.trim() === '' || !Number.isFinite(n)) return;
    const current = px(boxes()[i]!);
    setBox(i, fromPixels({ ...current, [field]: Math.round(n) }, img.width, img.height));
  }

  async function run() {
    const img = image();
    const f = file();
    if (!img || !f || boxes().length === 0) return;
    clearResult();
    setError('');
    setBusy(true);
    try {
      const canvas = canvasOf(img.bitmap, img.width, img.height);
      const ctx = canvas.getContext('2d')!;
      const pixels = ctx.getImageData(0, 0, img.width, img.height);
      const req: PaintRequest = { data: pixels.data, width: img.width, height: img.height, regions: boxes().map((rect) => ({ rect, style: style() })) };
      const out = await runOnce<PaintRequest, ReturnType<typeof paintRegions>>(makeWorker, req, { transfer: [pixels.data.buffer], fallback: paintRegions });
      ctx.putImageData(new ImageData(new Uint8ClampedArray(out.data), out.width, out.height), 0, 0);
      // PNG stays PNG so a screenshot keeps sharp text; anything else becomes a JPEG.
      const png = f.type === 'image/png';
      const type = png ? 'image/png' : 'image/jpeg';
      const blob = await blobOf(canvas, type, png ? undefined : 0.92);
      canvas.width = 0;
      const name = redactedName(f.name).replace(/\.[^.]+$/, '') + (png ? '.png' : '.jpg');
      setResult({ url: URL.createObjectURL(blob), name, bytes: blob.size, w: img.width, h: img.height, count: boxes().length, type: png ? 'PNG' : 'JPEG' });
    } catch {
      setError('The redaction could not be finished. The image may be too large for this device.');
    } finally {
      setBusy(false);
    }
  }

  const fieldClass = 'min-h-11 w-full min-w-0 box-border rounded border border-border bg-bg px-2 text-sm text-fg font-mono';

  return (
    <main class="mx-auto max-w-3xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="image-redact" preview={Preview}>
        {copy.heroNote}
      </ToolHero>

      <div class="mt-8 space-y-6">
        <ImagePicker id="image-redact-file" label="Image" over={over()} onFile={(f) => void accept(f)} hint="Or drop or paste an image, such as a screenshot. It is redacted here and never uploaded." />
        <Show when={error()}>
          <p class="rounded border border-danger bg-danger-soft p-3 text-sm text-fg" role="alert">{error()}</p>
        </Show>

        <Show when={image()}>
          {(img) => (
            <div class="space-y-5">
              <p class="m-0 text-xs text-muted">
                {file()!.name} · {img().width} × {img().height} px
              </p>
              <div class="space-y-2">
                <p class="m-0 text-sm font-medium">Cover with</p>
                <SegmentedControl aria-label="Cover with" value={style()} onChange={(v) => { clearResult(); setStyle(v); }} options={STYLES} />
                <Show
                  when={style() === 'solid'}
                  fallback={
                    <p class="m-0 rounded border border-warning bg-warning-soft p-3 text-sm text-fg" role="note">
                      {style() === 'pixelate' ? 'Pixelation' : 'Blur'} keeps an average of what was underneath, and that can leak. Pixelated numbers and blurred text have been
                      read back by trying every candidate and comparing. For card numbers, addresses and anything you must not reveal, use Solid black.
                    </p>
                  }
                >
                  <p class="m-0 text-xs text-muted">Solid black replaces the pixels under each box, so nothing of what was there remains in the file.</p>
                </Show>
              </div>

              <div>
                <p class="mb-2 text-xs text-muted">Drag on the picture to draw a box, or press Add a box. A selected box moves with the arrow keys; Shift with an arrow resizes it, Alt takes bigger steps, Delete removes it.</p>
                <div
                  ref={surface}
                  onPointerDown={(e) => {
                    if (e.target !== surface && !(e.target as Element).matches('img')) return;
                    e.preventDefault();
                    surface!.setPointerCapture(e.pointerId);
                    const p = pointFrom(e);
                    setDrag({ start: p, current: p });
                  }}
                  onPointerMove={(e) => {
                    const d = drag();
                    if (d) setDrag({ start: d.start, current: pointFrom(e) });
                  }}
                  onPointerUp={() => {
                    const r = live();
                    setDrag(null);
                    if (r && !isDegenerate(r)) change([...boxes(), r]);
                  }}
                  onPointerCancel={() => setDrag(null)}
                  class="relative w-full cursor-crosshair touch-none select-none overflow-hidden rounded border border-border bg-surface"
                >
                  <img src={previewUrl()} alt={file()!.name} class="pointer-events-none block w-full" draggable={false} style={{ 'image-rendering': img().width < 300 ? 'pixelated' : 'auto' }} />
                  <Index each={boxes()}>
                    {(r, i) => (
                      <span
                        tabindex="0"
                        role="group"
                        aria-label={`Box ${i + 1}. Arrow keys move it, Shift and an arrow resizes it, Delete removes it.`}
                        onKeyDown={(e) => onBoxKey(i, e)}
                        class={`absolute outline-none focus-visible:ring-2 focus-visible:ring-accent ${style() === 'solid' ? 'border-2 border-accent' : 'border-2 border-dashed border-accent'}`}
                        style={{
                          left: `${r().x * 100}%`,
                          top: `${r().y * 100}%`,
                          width: `${r().w * 100}%`,
                          height: `${r().h * 100}%`,
                          // Black here is the paint the output will carry, not page chrome, so it does not follow the theme.
                          'background-color': style() === 'solid' ? '#000' : undefined,
                        }}
                      />
                    )}
                  </Index>
                  <Show when={live()}>
                    {(r) => (
                      <span
                        class="pointer-events-none absolute border-2 border-accent"
                        style={{ left: `${r().x * 100}%`, top: `${r().y * 100}%`, width: `${r().w * 100}%`, height: `${r().h * 100}%` }}
                      />
                    )}
                  </Show>
                </div>
              </div>

              <div class="space-y-3">
                <div class="flex flex-wrap items-center gap-3">
                  <GhostButton onClick={() => change([...boxes(), newBox(boxes().length)])}>Add a box</GhostButton>
                  <Show when={boxes().length > 0}>
                    <GhostButton onClick={() => change([])}>Remove all boxes</GhostButton>
                  </Show>
                </div>
                <Index each={boxes()}>
                  {(r, i) => (
                    <fieldset class="m-0 min-w-0 rounded border border-border p-3">
                      <legend class="px-1 text-sm font-medium">Box {i + 1}, in pixels</legend>
                      <div class="grid grid-cols-2 items-end gap-2 sm:grid-cols-[repeat(4,minmax(0,1fr))_auto]">
                        <For each={[['x', 'Left'], ['y', 'Top'], ['w', 'Width'], ['h', 'Height']] as const}>
                          {([field, label]) => (
                            <label class="block min-w-0 text-xs text-muted">
                              {label}
                              <input
                                type="number"
                                inputmode="numeric"
                                min="0"
                                aria-label={`Box ${i + 1} ${label.toLowerCase()}`}
                                value={px(r())[field]}
                                onChange={(e) => setField(i, field, e.currentTarget.value)}
                                class={fieldClass}
                              />
                            </label>
                          )}
                        </For>
                        <button
                          type="button"
                          aria-label={`Remove box ${i + 1}`}
                          onClick={() => removeBox(i)}
                          class="col-span-2 min-h-11 rounded border border-border bg-transparent px-3 text-sm text-fg hover:border-danger sm:col-span-1"
                        >
                          Remove
                        </button>
                      </div>
                    </fieldset>
                  )}
                </Index>
              </div>

              <Button onClick={() => void run()} disabled={busy() || boxes().length === 0}>
                {busy() ? 'Redacting…' : 'Redact the image'}
              </Button>
            </div>
          )}
        </Show>

        <Show when={result()}>
          {(r) => (
            <div class="space-y-3">
              <p class="m-0 rounded border border-success bg-success-soft p-3 text-sm text-fg" role="status">
                Done. {r().count} {r().count === 1 ? 'box' : 'boxes'} painted into a {r().w} × {r().h} {r().type}, {fileSize(r().bytes)}. This is a new file made from the pixels
                alone, so the original’s EXIF metadata, including any GPS location, is not in it.
              </p>
              <img src={r().url} alt={`Redacted ${r().name}`} class="max-h-80 max-w-full rounded border border-border" />
              <div>
                <a href={r().url} download={r().name} class="inline-flex min-h-11 items-center rounded bg-accent px-4 text-sm font-medium text-accent-fg no-underline">
                  Download {r().name}
                </a>
              </div>
            </div>
          )}
        </Show>
      </div>
      <ToolContent route="image-redact" copy={copy} />
    </main>
  );
}
