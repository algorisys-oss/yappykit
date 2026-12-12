import { createEffect, createMemo, createSignal, on, onCleanup, Show } from 'solid-js';
import ToolHero from '../../components/ToolHero';
import ToolContent from '../tool-content';
import { Preview } from '../previews/signature-resizer';
import { useSeo } from '../../lib/seo';
import { ImagePicker, ErrorNote, Pills } from '../../components/ImageGeometryShell';
import { CheckField, NumberField, SelectField } from '../../components/DesignControls';
import { decodeImage, encodeCanvas } from '@core/image/canvas-codec';
import { runOnce, workerOrNull } from '@core/workers/once';
import type { Raster } from '@core/image/pixels/raster';
import { checkSize } from '@core/image/pixels/plan';
import { runKeyout, type KeyoutReply, type KeyoutRequest } from '@core/image/keyout/run';
import type { InkChoice, Sensitivity } from '@core/image/keyout/signature';
import { planResize } from '@core/image/resize';
import { targetSize } from '@core/target-size';
import { budgetOf, outputSize, padJpeg, signatureName, SIGNATURE_PRESETS, type SignaturePreset } from '@core/photo/signature';
import copy from '../../catalogue/signature-resizer/copy';

/**
 * Signature Resizer (English only; see src/catalogue).
 *
 * The visitor names the form; the page makes the file that form accepts:
 * the pixel size, a JPEG between the minimum and maximum KB, the paper made
 * white and cropped to the ink. The paper clean-up is Signature Extractor's,
 * run in its worker. The rest works on a picture at most 600 pixels wide, so
 * it runs here and redoes itself on every change.
 */

/** The working copy of the photo. A signature needs nowhere near a 12 MP phone photo, and the clean-up is linear in pixels. */
const WORK_SIDE = 1600;

/** Room around the ink inside the frame, as a share of each side. */
const MARGIN = 0.06;

const PENS: ReadonlyArray<{ value: Sensitivity; label: string }> = [
  { value: 'faint', label: 'Faint pen or pencil' },
  { value: 'normal', label: 'Normal pen' },
  { value: 'bold', label: 'Bold marker, grainy paper' },
];
const INKS: ReadonlyArray<{ value: InkChoice; label: string }> = [
  { value: 'keep', label: 'Keep the ink colour' },
  { value: 'black', label: 'Black' },
  { value: 'blue', label: 'Blue' },
];

const kb = (n: number) => `${(n / 1024).toFixed(1)} KB`;
const bytesLine = (n: number) => `${n.toLocaleString('en')} bytes (${kb(n)})`;

function rasterOfImage(drawable: CanvasImageSource, width: number, height: number): Raster {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) throw new Error('This browser could not make a drawing surface for the picture.');
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(drawable, 0, 0, width, height);
  const data = ctx.getImageData(0, 0, width, height).data;
  canvas.width = 0;
  canvas.height = 0;
  return { width, height, data };
}

function canvasOf(r: Raster): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = r.width;
  canvas.height = r.height;
  canvas.getContext('2d')?.putImageData(new ImageData(r.data as Uint8ClampedArray<ArrayBuffer>, r.width, r.height), 0, 0);
  return canvas;
}

/** The ink, centred in the frame with a margin, on white. */
function frame(ink: HTMLCanvasElement, size: { width: number; height: number }): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = size.width;
  canvas.height = size.height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('This browser could not make a drawing surface for the picture.');
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, size.width, size.height);
  const padX = Math.round(size.width * MARGIN);
  const padY = Math.round(size.height * MARGIN);
  const plan = planResize({ width: ink.width, height: ink.height }, { width: size.width - 2 * padX, height: size.height - 2 * padY }, 'contain');
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(ink, plan.source.x, plan.source.y, plan.source.w, plan.source.h, plan.dest.x + padX, plan.dest.y + padY, plan.dest.w, plan.dest.h);
  return canvas;
}

interface Made {
  url: string;
  name: string;
  bytes: number;
  width: number;
  height: number;
  padded: boolean;
  fits: boolean;
  quality: number;
}

const CUSTOM = 'custom';

export default function Tool() {
  useSeo('signature-resizer', copy);
  const workers = workerOrNull(() => new Worker(new URL('../../core/image/keyout/keyout.worker.ts', import.meta.url), { type: 'module' }));

  const [source, setSource] = createSignal<{ name: string; raster: Raster } | null>(null);
  const [error, setError] = createSignal('');
  const [presetId, setPresetId] = createSignal<string>(SIGNATURE_PRESETS[0]!.id);
  const [custom, setCustom] = createSignal({ width: 0, height: 0, minKb: 10, maxKb: 20 });
  const [clean, setClean] = createSignal(true);
  const [pen, setPen] = createSignal<Sensitivity>('normal');
  const [ink, setInk] = createSignal<InkChoice>('keep');
  const [inkCanvas, setInkCanvas] = createSignal<HTMLCanvasElement | null>(null);
  const [noInk, setNoInk] = createSignal(false);
  const [busy, setBusy] = createSignal(false);
  const [made, setMade] = createSignal<Made | null>(null);

  const preset = createMemo<Pick<SignaturePreset, 'width' | 'height' | 'minKb' | 'maxKb'>>(() => {
    if (presetId() !== CUSTOM) return SIGNATURE_PRESETS.find((p) => p.id === presetId())!;
    const c = custom();
    const fixed = c.width > 0 && c.height > 0;
    return { width: fixed ? Math.round(c.width) : null, height: fixed ? Math.round(c.height) : null, minKb: Math.max(0, c.minKb), maxKb: c.maxKb };
  });
  const customProblem = () => {
    if (presetId() !== CUSTOM) return '';
    const c = custom();
    if (!(c.maxKb > 0)) return 'Set the largest file size the form allows.';
    if (c.minKb >= c.maxKb) return 'The smallest size has to be below the largest.';
    if ((c.width > 0) !== (c.height > 0)) return 'Set both the width and the height, or leave both at 0 to keep the signature’s shape.';
    if (c.width > 2000 || c.height > 2000) return 'This page makes signatures up to 2000 pixels on a side.';
    return '';
  };

  const release = () => {
    const m = made();
    if (m) URL.revokeObjectURL(m.url);
  };
  onCleanup(release);

  async function accept(files: File[]) {
    const file = files[0];
    if (!file) return;
    setError('');
    setSource(null);
    setInkCanvas(null);
    release();
    setMade(null);
    setBusy(true);
    try {
      const image = await decodeImage(file);
      try {
        const refusal = checkSize(image.width, image.height);
        if (refusal) {
          setError(refusal);
          return;
        }
        const scale = Math.min(1, WORK_SIDE / Math.max(image.width, image.height));
        const raster = rasterOfImage(image.bitmap, Math.max(1, Math.round(image.width * scale)), Math.max(1, Math.round(image.height * scale)));
        setSource({ name: file.name || 'signature.jpg', raster });
      } finally {
        image.close();
      }
    } catch {
      setError('That picture could not be read. It may be damaged, or in a format this browser cannot open.');
    } finally {
      setBusy(false);
    }
  }

  // Step 1, in the worker: the paper made clear and the picture cropped to the ink.
  let cleanRun = 0;
  createEffect(
    on([source, clean, pen, ink], async ([s, wantClean, sensitivity, colour]) => {
      const mine = ++cleanRun;
      setNoInk(false);
      if (!s) return;
      if (!wantClean) {
        setInkCanvas(canvasOf(s.raster));
        return;
      }
      setBusy(true);
      try {
        // The worker takes the pixels by transfer, so it gets a copy and the page keeps the source.
        const copyOf: Raster = { width: s.raster.width, height: s.raster.height, data: new Uint8ClampedArray(s.raster.data) };
        const out = await runOnce<KeyoutRequest, KeyoutReply>(
          workers,
          { kind: 'signature', raster: copyOf, options: { ink: colour, sensitivity, crop: true } },
          { transfer: [copyOf.data.buffer as ArrayBuffer], fallback: runKeyout },
        );
        if (mine !== cleanRun) return;
        if (out.share === 0) {
          setNoInk(true);
          setInkCanvas(canvasOf(s.raster));
        } else {
          setInkCanvas(canvasOf(out.raster));
        }
      } catch (err) {
        if (mine === cleanRun) setError(err instanceof Error ? err.message : 'The paper could not be cleaned up.');
      } finally {
        if (mine === cleanRun) setBusy(false);
      }
    }),
  );

  // Step 2, here: the frame, then the best JPEG between the form's two limits.
  let makeRun = 0;
  createEffect(
    on([inkCanvas, preset], async ([canvas, p]) => {
      const mine = ++makeRun;
      if (!canvas || customProblem()) {
        release();
        setMade(null);
        return;
      }
      const size = outputSize(p, { width: canvas.width, height: canvas.height });
      const framed = frame(canvas, size);
      const budget = budgetOf(p);
      try {
        const r = await targetSize({
          encode: ({ quality }) => encodeCanvas(framed, 'image/jpeg', quality),
          budgetBytes: budget.max,
          // Above 0.5 a signature's thin strokes keep their edges; there is no reason to go lower for a picture this small.
          searchSpace: { quality: { min: 0.5, max: 1 } },
          strategy: 'binary',
        });
        if (mine !== makeRun) return;
        const padded = r.withinBudget && r.bytes < budget.min;
        const bytes = padded ? padJpeg(r.output, budget.min) : r.output;
        release();
        const s = source();
        setMade({
          url: URL.createObjectURL(new Blob([bytes as BlobPart], { type: 'image/jpeg' })),
          name: signatureName(s?.name ?? 'signature.jpg', size),
          bytes: bytes.byteLength,
          width: size.width,
          height: size.height,
          padded,
          fits: r.withinBudget,
          quality: r.params.quality,
        });
      } catch (err) {
        if (mine === makeRun) setError(err instanceof Error ? err.message : 'The signature could not be saved.');
      } finally {
        framed.width = 0;
        framed.height = 0;
      }
    }),
  );

  const presetOptions = [...SIGNATURE_PRESETS.map((p) => ({ value: p.id, label: p.label })), { value: CUSTOM, label: 'Custom: my form’s own numbers' }];
  const chosen = () => SIGNATURE_PRESETS.find((p) => p.id === presetId());

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="signature-resizer" preview={Preview}>
        {copy.heroNote}
      </ToolHero>

      <div class="mt-8 space-y-6">
        <ImagePicker id="signature-file" onFiles={(f) => void accept(f)} hint="A photo or scan of your signature on plain paper. JPEG, PNG, HEIC and most other pictures. Nothing is uploaded." />

        <Show when={error()}>
          <ErrorNote>{error()}</ErrorNote>
        </Show>

        <div class="space-y-2">
          <SelectField id="signature-preset" label="Which form is it for?" value={presetId()} options={presetOptions} onChange={setPresetId} />
          <Show when={chosen()}>
            {(p) => (
              <p class="text-xs text-muted">
                Checked on {p().lastVerified}. Forms change between cycles, so compare with your notification;{' '}
                <a href={p().sourceUrl} rel="noopener noreferrer" target="_blank" class="text-accent">
                  official site
                </a>
                .
              </p>
            )}
          </Show>
        </div>

        <Show when={presetId() === CUSTOM}>
          <div class="grid grid-cols-2 gap-4">
            <NumberField id="sig-width" label="Width" unit="px" min={0} step={1} value={custom().width} onChange={(v) => setCustom({ ...custom(), width: v })} hint="0 keeps the shape" />
            <NumberField id="sig-height" label="Height" unit="px" min={0} step={1} value={custom().height} onChange={(v) => setCustom({ ...custom(), height: v })} hint="0 keeps the shape" />
            <NumberField id="sig-min" label="Smallest file" unit="KB" min={0} value={custom().minKb} onChange={(v) => setCustom({ ...custom(), minKb: v })} />
            <NumberField id="sig-max" label="Largest file" unit="KB" min={1} value={custom().maxKb} onChange={(v) => setCustom({ ...custom(), maxKb: v })} />
          </div>
          <Show when={customProblem()}>
            <ErrorNote>{customProblem()}</ErrorNote>
          </Show>
        </Show>

        <CheckField id="signature-clean" label="Make the paper white and crop to the signature" checked={clean()} onChange={setClean} />
        <Show when={clean()}>
          <Pills label="The pen" options={PENS} value={pen()} onChange={setPen} />
          <Pills label="Ink colour" options={INKS} value={ink()} onChange={setInk} />
        </Show>
        <Show when={noInk()}>
          <p class="text-sm text-muted" role="status">
            No ink was found, so the picture is used as it is. Try “Faint pen or pencil”, or a photo with the signature larger in the frame.
          </p>
        </Show>

        <Show when={busy()}>
          <p class="text-sm text-muted" role="status">Working…</p>
        </Show>

        <Show when={made()}>
          {(m) => (
            <div class="space-y-3">
              <div class="inline-block rounded border border-border p-2">
                <img src={m().url} alt="Your signature, resized" width={m().width} height={m().height} class="block h-auto max-w-full" style={{ 'image-rendering': m().width < 300 ? 'pixelated' : 'auto', width: `${Math.min(560, Math.max(m().width, m().width * 2))}px` }} />
              </div>
              <p class="rounded border border-border bg-surface p-3 text-sm text-fg" role="status">
                <Show
                  when={m().fits}
                  fallback={
                    <>
                      Even at the lowest quality this page allows, the signature is {bytesLine(m().bytes)}, over the {preset().maxKb} KB limit. Choose a smaller pixel size, or check the limit in your notification.
                    </>
                  }
                >
                  {m().width} × {m().height} pixels, JPEG, {bytesLine(m().bytes)}. That is inside {preset().minKb > 0 ? `${preset().minKb} to ` : 'under '}
                  {preset().maxKb} KB whether the portal counts a kilobyte as 1,000 or 1,024 bytes.
                  <Show when={m().padded}>
                    {' '}
                    At the best quality the picture was smaller than the {preset().minKb} KB minimum, so blank comment data was added to the file to reach it. The picture itself is unchanged.
                  </Show>
                </Show>
              </p>
              <Show when={m().fits}>
                <a href={m().url} download={m().name} class="inline-flex min-h-11 items-center rounded bg-accent px-4 py-2 text-sm font-medium text-accent-fg no-underline">
                  Download signature ({kb(m().bytes)})
                </a>
              </Show>
            </div>
          )}
        </Show>
      </div>

      <ToolContent route="signature-resizer" copy={copy} />
    </main>
  );
}

