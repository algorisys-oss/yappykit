import { createEffect, createMemo, createSignal, onCleanup, Show, type JSX } from 'solid-js';
import { Button } from '../lib/zen';
import ToolHero from './ToolHero';
import ToolContent from '../routes/tool-content';
import { CheckField, ColorField, download } from './DesignControls';
import { ErrorNote, ImagePicker, Pills } from './ImageGeometryShell';
import { useSeo } from '../lib/seo';
import { detectCapabilities } from '@core/capability';
import type { AnyToolKey } from '../i18n/routes';
import type { ToolCopy } from '../catalogue/types';
import { decodeImage, type DecodedImage } from '@core/image/canvas-codec';
import { runOnce, workerOrNull } from '@core/workers/once';
import type { Raster } from '@core/image/pixels/raster';
import { checkSize, effectFileName, previewSize } from '@core/image/pixels/plan';
import { borderColour, parseHex, STRENGTHS, toHex, type Strength } from '@core/image/keyout/remove';
import { detectScreen, type ChromaStrength, type Screen } from '@core/image/keyout/chroma';
import type { InkChoice, Sensitivity } from '@core/image/keyout/signature';
import { runKeyout, type KeyoutReply, type KeyoutRequest } from '@core/image/keyout/run';

/**
 * The page of the colour-removal tools: Remove Solid Background, Green Screen
 * Remover and Signature Extractor. One picture in, a transparent PNG out.
 *
 * None of them uses a model. Each removes something it can describe exactly
 * (one colour, a screen colour, paper lighter than its surroundings), and the
 * page says so. The look is chosen by outcome ("Clean edges", "Remove more"),
 * judged on a live preview at most 800 px long that runs here, because its
 * size is bounded; the full-size picture is made in a worker on download.
 */

export type KeyOutMode = 'remove' | 'chroma' | 'signature';

export interface KeyOutToolProps {
  tool: AnyToolKey;
  copy: ToolCopy;
  preview: () => JSX.Element;
  mode: KeyOutMode;
  /** holiday.jpg becomes holiday-<suffix>.png. */
  suffix: string;
}

const STRENGTH_PILLS: ReadonlyArray<{ value: Strength; label: string }> = [
  { value: 'clean', label: 'Clean edges' },
  { value: 'balanced', label: 'Balanced' },
  { value: 'more', label: 'Remove more' },
];
const EDGES: ReadonlyArray<{ value: 'sharp' | 'soft'; label: string }> = [
  { value: 'soft', label: 'Soft edge' },
  { value: 'sharp', label: 'Sharp edge' },
];
const SCREENS: ReadonlyArray<{ value: Screen; label: string }> = [
  { value: 'green', label: 'Green screen' },
  { value: 'blue', label: 'Blue screen' },
];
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

const kb = (n: number) => (n < 1024 * 1024 ? `${(n / 1024).toFixed(1)} KB` : `${(n / 1024 / 1024).toFixed(2)} MB`);
const CHECKER = {
  'background-image':
    'linear-gradient(45deg, var(--zen-color-border) 25%, transparent 25%, transparent 75%, var(--zen-color-border) 75%), linear-gradient(45deg, var(--zen-color-border) 25%, transparent 25%, transparent 75%, var(--zen-color-border) 75%)',
  'background-size': '16px 16px',
  'background-position': '0 0, 8px 8px',
};

function pixelsOf(drawable: CanvasImageSource, width: number, height: number): Raster {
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

function paint(canvas: HTMLCanvasElement, r: Raster) {
  canvas.width = r.width;
  canvas.height = r.height;
  canvas.getContext('2d')?.putImageData(new ImageData(r.data as Uint8ClampedArray<ArrayBuffer>, r.width, r.height), 0, 0);
}

function encodePng(r: Raster): Promise<Blob> {
  const canvas = document.createElement('canvas');
  paint(canvas, r);
  return new Promise((resolve, reject) =>
    canvas.toBlob((b) => {
      canvas.width = 0;
      canvas.height = 0;
      if (b) resolve(b);
      else reject(new Error('The picture could not be saved.'));
    }, 'image/png'),
  );
}

interface Source {
  image: DecodedImage;
  name: string;
  preview: Raster;
  /** Found on the border when the picture came in. */
  edge: { colour: [number, number, number]; share: number };
  screen: Screen | null;
}

export default function KeyOutTool(props: KeyOutToolProps) {
  useSeo(props.tool, props.copy);
  const workers = detectCapabilities().webWorkers;
  const [source, setSource] = createSignal<Source | null>(null);
  const [error, setError] = createSignal('');
  const [busy, setBusy] = createSignal(false);
  const [original, setOriginal] = createSignal(false);
  const [saved, setSaved] = createSignal<string | null>(null);

  const [key, setKey] = createSignal('#ffffff');
  const [strength, setStrength] = createSignal<Strength>('balanced');
  const [edge, setEdge] = createSignal<'sharp' | 'soft'>('soft');
  const [connected, setConnected] = createSignal(true);
  const [screen, setScreen] = createSignal<Screen>('green');
  const [spill, setSpill] = createSignal(true);
  const [pen, setPen] = createSignal<Sensitivity>('normal');
  const [ink, setInk] = createSignal<InkChoice>('keep');
  const [crop, setCrop] = createSignal(true);

  let abort: AbortController | null = null;
  onCleanup(() => {
    abort?.abort();
    source()?.image.close();
  });

  async function accept(files: File[]) {
    const file = files[0];
    if (!file) return;
    abort?.abort();
    setError('');
    setSaved(null);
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
        return;
      }
      const p = previewSize(image.width, image.height);
      const preview = pixelsOf(image.bitmap, p.width, p.height);
      const found = borderColour(preview);
      const s: Source = { image, name: file.name || 'image', preview, edge: found, screen: detectScreen(preview) };
      setKey(toHex(found.colour));
      if (s.screen) setScreen(s.screen);
      setSource(s);
    } catch {
      setError('That picture could not be read. It may be damaged, or in a format this browser cannot open.');
    } finally {
      setBusy(false);
    }
  }

  const request = (raster: Raster): KeyoutRequest => {
    if (props.mode === 'remove') {
      const t = STRENGTHS[strength()];
      return {
        kind: 'remove',
        raster,
        options: { key: parseHex(key()) ?? [255, 255, 255], tolerance: t.tolerance, feather: edge() === 'soft' ? t.feather : 0, connected: connected() },
      };
    }
    if (props.mode === 'chroma') return { kind: 'chroma', raster, options: { screen: screen(), strength: strength() as ChromaStrength, spill: spill() } };
    return { kind: 'signature', raster, options: { ink: ink(), sensitivity: pen(), crop: crop() } };
  };

  const processed = createMemo<KeyoutReply | null>(() => {
    const s = source();
    return s ? runKeyout(request(s.preview)) : null;
  });

  // A finished download no longer matches once a setting changes.
  createEffect(() => {
    processed();
    setSaved(null);
  });

  let canvas: HTMLCanvasElement | undefined;
  createEffect(() => {
    const s = source();
    const shown = original() ? s?.preview : processed()?.raster;
    if (canvas && shown) paint(canvas, shown);
  });

  function pick(e: MouseEvent) {
    const s = source();
    if (props.mode !== 'remove' || !s || !canvas) return;
    const box = canvas.getBoundingClientRect();
    // Result and original are the same size here, so a click reads the original's pixel under it.
    const x = Math.min(s.preview.width - 1, Math.max(0, Math.floor(((e.clientX - box.left) / box.width) * s.preview.width)));
    const y = Math.min(s.preview.height - 1, Math.max(0, Math.floor(((e.clientY - box.top) / box.height) * s.preview.height)));
    const o = (y * s.preview.width + x) * 4;
    setKey(toHex([s.preview.data[o]!, s.preview.data[o + 1]!, s.preview.data[o + 2]!]));
  }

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
      const make = workerOrNull(() => new Worker(new URL('../core/image/keyout/keyout.worker.ts', import.meta.url), { type: 'module' }));
      const out = await runOnce<KeyoutRequest, KeyoutReply>(make, request(full), {
        transfer: [full.data.buffer as ArrayBuffer],
        signal: mine.signal,
        fallback: runKeyout,
      });
      if (mine.signal.aborted) return;
      const blob = await encodePng(out.raster);
      const name = effectFileName(s.name, props.suffix, 'image/png');
      download(blob, name, 'image/png');
      setSaved(`Saved ${name}, ${out.raster.width} × ${out.raster.height} pixels, ${kb(blob.size)}.`);
    } catch (err) {
      if (!(err instanceof Error && err.message === 'Cancelled')) {
        setError('The full-size picture could not be made. If it is very large, make it smaller with Image Resize and try again.');
      }
    } finally {
      if (abort === mine) setBusy(false);
    }
  }

  const pct = (share: number) => `${Math.round(share * 100)}%`;
  const resultLine = () => {
    const r = processed();
    if (!r) return '';
    if (props.mode === 'signature') {
      return r.share === 0
        ? 'No ink was found. Try "Faint pen or pencil", or a photo with the signature larger in the frame.'
        : `Ink found${crop() ? `, cropped to ${r.raster.width} × ${r.raster.height} in the preview` : ''}. Everything else is transparent.`;
    }
    return r.share === 0 ? 'Nothing matched, so nothing was removed. Try "Remove more", or pick the background colour on the picture.' : `${pct(r.share)} of the picture is now transparent.`;
  };

  return (
    <main class="mx-auto max-w-5xl px-6 py-12">
      <ToolHero title={props.copy.heroTitle} tool={props.tool} preview={props.preview}>
        {props.copy.heroNote}
      </ToolHero>

      <div class="mt-8 space-y-6">
        <div class="max-w-2xl">
          <ImagePicker id={`${props.tool}-file`} onFiles={(f) => void accept(f)} />
          <Show when={source()}>
            {(s) => (
              <p class="mt-2 break-words text-xs text-muted">
                {s().name}: {s().image.width} × {s().image.height} pixels
              </p>
            )}
          </Show>
        </div>

        <Show when={busy() && !source()}>
          <p class="text-sm text-muted" role="status">Reading the picture…</p>
        </Show>
        <Show when={error()}>
          <ErrorNote>{error()}</ErrorNote>
        </Show>

        <Show when={source()}>
          {(s) => (
            <div class="grid grid-cols-[minmax(0,1fr)] gap-6 md:grid-cols-[minmax(0,18rem)_minmax(0,1fr)]">
              <div class="min-w-0 space-y-2">
                <div class="flex flex-wrap items-center justify-between gap-2">
                  <p class="m-0 text-sm font-medium">{original() ? 'Original' : 'Result'}</p>
                  <button
                    type="button"
                    aria-pressed={original()}
                    onClick={() => setOriginal(!original())}
                    class={`min-h-9 cursor-pointer rounded-full border px-3 py-1.5 text-sm font-medium ${original() ? 'border-accent bg-accent text-accent-fg' : 'border-border bg-surface text-fg hover:border-accent'}`}
                  >
                    Show original
                  </button>
                </div>
                <div class="flex min-h-40 items-center justify-center rounded border border-border p-2" style={CHECKER}>
                  <canvas
                    ref={canvas}
                    role="img"
                    aria-label={original() ? 'The original picture' : 'The picture with the background removed'}
                    onClick={pick}
                    class={`block h-auto max-h-[32rem] w-auto max-w-full ${props.mode === 'remove' ? 'cursor-crosshair' : ''}`}
                  />
                </div>
                <p class="m-0 text-xs text-muted" role="status">{resultLine()}</p>
              </div>

              <div class="min-w-0 space-y-5 md:order-first">
                <Show when={props.mode === 'remove'}>
                  <div class="space-y-2">
                    <ColorField id={`${props.tool}-key`} label="Background colour to remove" value={key()} onChange={setKey} />
                    <p class="m-0 text-xs text-muted">
                      {s().edge.share >= 0.5
                        ? `Found on ${pct(s().edge.share)} of the picture's edge. Click the picture to pick another colour.`
                        : `The edge is not one colour (the most common covers ${pct(s().edge.share)}). Click the background on the picture to pick it.`}
                    </p>
                  </div>
                  <Pills label="How much to remove" options={STRENGTH_PILLS} value={strength()} onChange={setStrength} />
                  <Pills label="Edge" options={EDGES} value={edge()} onChange={setEdge} />
                  <CheckField
                    id={`${props.tool}-connected`}
                    label="Only background that reaches the edge of the picture"
                    checked={connected()}
                    onChange={setConnected}
                  />
                </Show>

                <Show when={props.mode === 'chroma'}>
                  <Pills label="Screen colour" options={SCREENS} value={screen()} onChange={setScreen} />
                  <p class="m-0 text-xs text-muted">
                    {s().screen ? `The edge of the picture looks like a ${s().screen} screen.` : 'The edge of the picture is not clearly green or blue. Choose the screen colour above.'}
                  </p>
                  <Pills label="How much to remove" options={STRENGTH_PILLS} value={strength()} onChange={setStrength} />
                  <CheckField id={`${props.tool}-spill`} label={`Take the ${screen()} glow off edges and hair`} checked={spill()} onChange={setSpill} />
                </Show>

                <Show when={props.mode === 'signature'}>
                  <Pills label="Written with" options={PENS} value={pen()} onChange={setPen} />
                  <Pills label="Ink colour" options={INKS} value={ink()} onChange={setInk} />
                  <CheckField id={`${props.tool}-crop`} label="Crop to the signature" checked={crop()} onChange={setCrop} />
                </Show>

                <div class="space-y-2">
                  <Button onClick={() => void save()} disabled={busy()}>
                    {busy() ? 'Working on the full picture…' : 'Download PNG'}
                  </Button>
                  <p class="m-0 text-xs text-muted">
                    Saved as PNG at full size, {s().image.width} × {s().image.height}
                    {props.mode === 'signature' && crop() ? ' before the crop' : ''}, because PNG keeps transparency.
                  </p>
                  <Show when={!workers}>
                    <p class="m-0 text-xs text-muted">
                      This browser cannot run background work, so the full picture is made on this page. It may stop responding for a few seconds.
                    </p>
                  </Show>
                  <Show when={saved()}>
                    <p class="rounded border border-success bg-success-soft p-3 text-sm text-fg" role="status">
                      {saved()}
                    </p>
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
