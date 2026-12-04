/**
 * The shared page of the image-effect tools (grayscale, sepia, blur, ...):
 * pick, paste or drop an image, choose a named look, see it at once, download
 * it full size in the format it came in.
 *
 * HOW A TOOL PAGE USES IT
 *
 * The page names an effect from the registry (src/core/image/pixels/registry.ts)
 * and offers a few presets, each named for the look it gives. The preset's
 * `value` is that effect's parameter, so its type is checked against the
 * registry. One optional fine-tune slider sits behind the presets, folded away.
 *
 *   import ImageEffectTool from '../../components/ImageEffectTool';
 *   import { Preview } from '../previews/sepia-filter';
 *   import copy from '../../catalogue/sepia-filter/copy';
 *
 *   export default function Tool() {
 *     return (
 *       <ImageEffectTool
 *         tool="sepia-filter"          // catalogue key: SEO, hero, article
 *         copy={copy}
 *         preview={Preview}
 *         effect="sepia"               // id in EFFECTS
 *         suffix="sepia"               // holiday.jpg -> holiday-sepia.jpg
 *         presets={[
 *           { label: 'Warm tint', value: 0.4, hint: 'A hint of brown; colours still show.' },
 *           { label: 'Old photo', value: 0.8 },
 *           { label: 'Full sepia', value: 1 },
 *         ]}
 *         initial={1}                  // index of the preset chosen on load (default 0)
 *         fineTune={{
 *           label: 'Strength', min: 0, max: 100, unit: '%',
 *           read: (p) => Math.round(p * 100),   // parameter -> slider (also gets the preview Raster)
 *           write: (n) => n / 100,              // slider -> parameter (gets the current one too)
 *         }}
 *         note="Optional honest line under the controls."
 *       />
 *     );
 *   }
 *
 * A NEW EFFECT is one pure function in src/core/image/pixels/effects.ts (with
 * its test) and one line in EFFECTS. The worker and this shell need no change.
 *
 * What the shell does, so pages do not have to: decode (HEIC included) and the
 * size cap, the live preview on a copy at most PREVIEW_SIDE px long (run here
 * on the main thread, which is safe because its size is bounded), the
 * before/after toggle, and the full-size run in effect.worker.ts with the
 * pixels transferred, falling back to this thread where there are no workers.
 * The download keeps JPEG, PNG and WebP; anything else, or a format this
 * browser cannot write, comes out as PNG and the page says so.
 */
import { createEffect, createMemo, createSignal, For, on, onCleanup, Show, type JSX } from 'solid-js';
import { Button } from '../lib/zen';
import ToolHero from './ToolHero';
import ToolContent from '../routes/tool-content';
import { RangeField, download } from './DesignControls';
import { useSeo } from '../lib/seo';
import { useI18n } from '../i18n/runtime';
import { usePasteImages } from '../lib/paste';
import type { AnyToolKey } from '../i18n/routes';
import type { ToolCopy } from '../catalogue/types';
import { detectCapabilities } from '@core/capability';
import { decodeImage, type DecodedImage } from '@core/image/canvas-codec';
import { runOnce, workerOrNull } from '@core/workers/once';
import type { Raster } from '@core/image/pixels/raster';
import { applyEffect, runEffect, type EffectId, type EffectParam, type EffectRequest } from '@core/image/pixels/registry';
import { checkSize, effectFileName, outputFormatFor, previewSize, type EffectOutput } from '@core/image/pixels/plan';

export interface EffectPreset<P> {
  /** Named for the look it gives ("Soft", "Newspaper"), never for a number. */
  label: string;
  /** One short line shown under the presets while this one is chosen. */
  hint?: string;
  value: P;
}

export interface EffectFineTune<P> {
  label: string;
  min: number;
  max: number;
  step?: number;
  unit?: string;
  /** The slider position for a parameter. `preview` is there for a parameter worked out from the image, such as an automatic level. */
  read: (param: P, preview: Raster) => number;
  write: (value: number, current: P) => P;
}

export interface ImageEffectToolProps<E extends EffectId> {
  tool: AnyToolKey;
  copy: ToolCopy;
  preview: () => JSX.Element;
  effect: E;
  /** Added to the file name: holiday.jpg becomes holiday-<suffix>.jpg. */
  suffix: string;
  presets: readonly EffectPreset<EffectParam<E>>[];
  initial?: number;
  fineTune?: EffectFineTune<EffectParam<E>>;
  /** Heading over the presets. */
  presetsLabel?: string;
  note?: JSX.Element;
  /**
   * Hands the page a way to choose a preset itself. A page with its own
   * fields (the duotone colours) builds a preset from them and chooses it when
   * they change, since the shell reads a preset's value only when it is chosen.
   */
  control?: (api: { choose: (index: number) => void }) => void;
}

const QUALITY = 0.92;
const FORMAT_LABEL: Record<EffectOutput, string> = { 'image/jpeg': 'JPEG', 'image/png': 'PNG', 'image/webp': 'WebP' };

const kb = (n: number) => (n < 1024 * 1024 ? `${(n / 1024).toFixed(1)} KB` : `${(n / 1024 / 1024).toFixed(2)} MB`);
const dims = (w: number, h: number) => `${w} × ${h}`;

function pixelsOf(drawable: CanvasImageSource, width: number, height: number): Raster {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) throw new Error('This browser could not make a drawing surface for the image.');
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(drawable, 0, 0, width, height);
  const img = ctx.getImageData(0, 0, width, height);
  canvas.width = 0;
  canvas.height = 0;
  return { width, height, data: img.data };
}

function paint(canvas: HTMLCanvasElement, r: Raster) {
  canvas.width = r.width;
  canvas.height = r.height;
  canvas.getContext('2d')?.putImageData(new ImageData(r.data as Uint8ClampedArray<ArrayBuffer>, r.width, r.height), 0, 0);
}

function encode(r: Raster, type: EffectOutput): Promise<Blob> {
  const canvas = document.createElement('canvas');
  paint(canvas, r);
  return new Promise<Blob>((resolve, reject) =>
    canvas.toBlob((b) => {
      canvas.width = 0;
      canvas.height = 0;
      if (b) resolve(b);
      else reject(new Error('The image could not be saved.'));
    }, type, QUALITY),
  );
}

interface Source {
  image: DecodedImage;
  name: string;
  /** Lower-cased extension or subtype, for saying which format could not be kept. */
  kind: string;
  format: EffectOutput;
  preview: Raster;
}

export default function ImageEffectTool<E extends EffectId>(props: ImageEffectToolProps<E>) {
  const { m, path } = useI18n();
  useSeo(props.tool, props.copy);
  const workers = detectCapabilities().webWorkers;

  const [source, setSource] = createSignal<Source | null>(null);
  const [chosen, setChosen] = createSignal<number | null>(props.initial ?? 0);
  const [param, setParam] = createSignal<EffectParam<E>>(props.presets[props.initial ?? 0]!.value);
  const [original, setOriginal] = createSignal(false);
  const [error, setError] = createSignal('');
  const [tooBig, setTooBig] = createSignal(false);
  const [busy, setBusy] = createSignal(false);
  const [saved, setSaved] = createSignal<{ name: string; bytes: number; note: string } | null>(null);

  let abort: AbortController | null = null;
  onCleanup(() => {
    abort?.abort();
    source()?.image.close();
  });
  // A download started for the old look or the old image is no longer wanted.
  createEffect(on([param, source], () => { abort?.abort(); setSaved(null); }, { defer: true }));

  usePasteImages((files) => void accept(files[0]!));

  function onPick(e: Event & { currentTarget: HTMLInputElement }) {
    const file = e.currentTarget.files?.[0];
    e.currentTarget.value = '';
    if (file) void accept(file);
  }

  async function accept(file: File) {
    setError('');
    setTooBig(false);
    setOriginal(false);
    source()?.image.close();
    setSource(null);
    setBusy(true);
    try {
      const image = await decodeImage(file);
      const refusal = checkSize(image.width, image.height);
      if (refusal) {
        image.close();
        setError(refusal);
        setTooBig(true);
        return;
      }
      const p = previewSize(image.width, image.height);
      const ext = file.name.includes('.') ? file.name.slice(file.name.lastIndexOf('.') + 1) : '';
      setSource({
        image,
        name: file.name || 'image',
        kind: (file.type.split('/')[1] || ext || 'this').toUpperCase(),
        format: outputFormatFor(file.type),
        preview: pixelsOf(image.bitmap, p.width, p.height),
      });
    } catch {
      setError('That image could not be read. It may be damaged, or in a format this browser cannot open.');
    } finally {
      setBusy(false);
    }
  }

  const processed = createMemo(() => {
    const s = source();
    return s ? applyEffect(props.effect, s.preview, param()) : null;
  });

  let canvas: HTMLCanvasElement | undefined;
  createEffect(() => {
    const s = source();
    const shown = original() ? s?.preview : processed();
    if (canvas && shown) paint(canvas, shown);
  });

  const choose = (i: number) => {
    setChosen(i);
    setParam(() => props.presets[i]!.value);
  };
  props.control?.({ choose });

  const tune = (n: number) => {
    const f = props.fineTune;
    if (!f) return;
    setChosen(null);
    setParam(() => f.write(Math.min(f.max, Math.max(f.min, n)), param()));
  };

  async function save() {
    const s = source();
    if (!s) return;
    abort?.abort();
    const mine = new AbortController();
    abort = mine;
    setBusy(true);
    setError('');
    setSaved(null);
    try {
      const full = pixelsOf(s.image.bitmap, s.image.width, s.image.height);
      const make = workerOrNull(
        () => new Worker(new URL('../core/image/pixels/effect.worker.ts', import.meta.url), { type: 'module' }),
      );
      const request: EffectRequest = { effect: props.effect, param: param(), raster: full };
      const out = await runOnce<EffectRequest, Raster>(make, request, {
        transfer: [full.data.buffer as ArrayBuffer],
        signal: mine.signal,
        fallback: runEffect,
      });
      if (mine.signal.aborted) return;
      const blob = await encode(out, s.format);
      // canvas.toBlob quietly writes PNG for a type it cannot encode (WebP in
      // older Safari), so the name follows what really came back.
      const got = outputFormatFor(blob.type);
      const name = effectFileName(s.name, props.suffix, got);
      download(blob, name, got);
      setSaved({
        name,
        bytes: blob.size,
        note: got === s.format ? '' : `This browser cannot write ${FORMAT_LABEL[s.format]}, so it was saved as PNG.`,
      });
    } catch (err) {
      if (!(err instanceof Error && err.message === 'Cancelled')) {
        setError('The full-size image could not be made. If it is very large, make it smaller with Image Resize and try again.');
      }
    } finally {
      if (abort === mine) setBusy(false);
    }
  }

  const formatNote = (s: Source) =>
    s.format === 'image/png' && s.kind !== 'PNG'
      ? `Saves as PNG, which keeps every pixel. Browsers cannot write ${s.kind} files.`
      : `Saves as ${FORMAT_LABEL[s.format]}, like the original, at full size.`;

  const pill = (on: boolean) =>
    `min-h-9 cursor-pointer rounded-full border px-3 py-1.5 text-sm font-medium transition ${
      on ? 'border-accent bg-accent text-accent-fg' : 'border-border bg-surface text-fg hover:border-accent'
    }`;

  return (
    <main class="mx-auto max-w-5xl px-6 py-12">
      <ToolHero title={props.copy.heroTitle} tool={props.tool} preview={props.preview}>
        {props.copy.heroNote}
      </ToolHero>

      <div class="mt-8 space-y-6">
        <div class="max-w-2xl">
          <label class="mb-2 block text-sm font-medium" for="effect-file">
            Choose an image
          </label>
          <input
            id="effect-file"
            type="file"
            accept="image/*,.heic,.heif"
            onChange={onPick}
            class="box-border block w-full cursor-pointer rounded border border-border bg-surface p-2 text-sm text-fg file:me-3 file:cursor-pointer file:rounded file:border-0 file:bg-accent file:px-3 file:py-1.5 file:text-accent-fg"
          />
          <p class="mt-2 text-xs text-muted">JPEG, PNG, WebP, or an iPhone HEIC photo. Drop it on the box above, or pick it.</p>
          <p class="mt-2 text-xs text-muted">{m.content.pasteHint}</p>
          <Show when={source()}>
            {(s) => (
              <p class="mt-2 text-xs text-muted">
                {s().name}, {dims(s().image.width, s().image.height)}
              </p>
            )}
          </Show>
        </div>

        <Show when={busy() && !source()}>
          <p class="text-sm text-muted" role="status">Reading the image…</p>
        </Show>

        <Show when={error()}>
          <p class="rounded border border-danger bg-danger-soft p-3 text-sm text-fg" role="alert">
            {error()}{' '}
            <Show when={tooBig()}>
              <a href={path('image-resize')} class="text-accent underline">
                Make it smaller with Image Resize
              </a>
            </Show>
          </p>
        </Show>

        <Show when={source()}>
          {(s) => (
            <div class="grid grid-cols-[minmax(0,1fr)] gap-6 md:grid-cols-[minmax(0,18rem)_minmax(0,1fr)]">
              {/* Preview first in the page order, so on a phone the picture sits right above the looks that change it. */}
              <div class="min-w-0 space-y-2">
                <div class="flex flex-wrap items-center justify-between gap-2">
                  <p class="m-0 text-sm font-medium">{original() ? 'Original' : 'Preview'}</p>
                  <button type="button" aria-pressed={original()} onClick={() => setOriginal(!original())} class={pill(original())}>
                    Show original
                  </button>
                </div>
                <div class="flex min-h-40 items-center justify-center rounded border border-border bg-surface p-2">
                  <canvas
                    ref={canvas}
                    role="img"
                    aria-label={original() ? 'The original image' : 'Preview of the image with the effect'}
                    class="block h-auto max-h-[32rem] w-auto max-w-full"
                  />
                </div>
                <p class="text-xs text-muted">
                  {s().preview.width === s().image.width
                    ? `Shown at full size, ${dims(s().image.width, s().image.height)}.`
                    : `Preview at ${dims(s().preview.width, s().preview.height)}. The download is full size, ${dims(s().image.width, s().image.height)}.`}
                </p>
              </div>
              <div class="min-w-0 space-y-5 md:order-first">
                <fieldset class="m-0 min-w-0 border-0 p-0">
                  <legend class="mb-2 p-0 text-sm font-medium">{props.presetsLabel ?? 'Look'}</legend>
                  <div class="flex flex-wrap gap-2">
                    <For each={props.presets}>
                      {(preset, i) => (
                        <button type="button" aria-pressed={chosen() === i()} onClick={() => choose(i())} class={pill(chosen() === i())}>
                          {preset.label}
                        </button>
                      )}
                    </For>
                  </div>
                  <Show when={chosen() !== null && props.presets[chosen()!]!.hint}>
                    <p class="mt-2 text-xs text-muted">{props.presets[chosen()!]!.hint}</p>
                  </Show>
                </fieldset>

                <Show when={props.fineTune}>
                  {(f) => (
                    <details class="rounded border border-border bg-surface p-3" open={chosen() === null}>
                      <summary class="cursor-pointer text-sm font-medium text-fg">Fine-tune</summary>
                      <div class="mt-3">
                        <RangeField
                          id="effect-fine-tune"
                          label={f().label}
                          value={f().read(param(), s().preview)}
                          min={f().min}
                          max={f().max}
                          step={f().step}
                          unit={f().unit}
                          onChange={tune}
                        />
                      </div>
                    </details>
                  )}
                </Show>

                <Show when={props.note}>
                  <div class="rounded border border-border bg-surface p-3 text-xs text-muted">{props.note}</div>
                </Show>

                <div class="space-y-2">
                  <Button onClick={() => void save()} disabled={busy()}>
                    {busy() ? 'Working on the full image…' : `Download ${FORMAT_LABEL[s().format]}`}
                  </Button>
                  <p class="text-xs text-muted">{formatNote(s())}</p>
                  <Show when={!workers}>
                    <p class="text-xs text-muted">
                      This browser cannot run background work, so the full-size image is made on this page. It may
                      stop responding for a few seconds on a large photo.
                    </p>
                  </Show>
                  <Show when={saved()}>
                    {(r) => (
                      <p class="rounded border border-success bg-success-soft p-3 text-sm text-fg" role="status">
                        Saved {r().name}, {kb(r().bytes)}. {r().note}
                      </p>
                    )}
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
