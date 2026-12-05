import { createEffect, createMemo, createSignal, Show, type JSX } from 'solid-js';
import { Button } from '../lib/zen';
import { CheckField, ColorField, TextField, download } from './DesignControls';
import { ErrorNote, ImagePicker, Pills, PlanNote, SourceLine, kb, useImageSources } from './ImageGeometryShell';
import type { DecodedImage } from '@core/image/canvas-codec';
import { runOnce, workerOrNull } from '@core/workers/once';
import { checkOutput } from '@core/image/geometry/plan';
import { paintScene, render, type Scene, type SceneRequest, type Surface } from '@core/image/mockup/draw';
import { DEFAULTS, mockupName, mockupScene, type Chrome, type Cutout, type FrameKind } from '@core/image/mockup/frames';

/**
 * The screenshot mockup tools (browser, macOS and Windows windows, laptop,
 * phone) and the pieces the caption and text tools share with them: a live
 * preview that paints the same Scene the download does, only smaller, and
 * the download painted in a worker where the browser has OffscreenCanvas.
 *
 * Imports zen, so only tool routes may import it.
 */

/** The preview is drawn no wider than this; the download is always full size. */
const PREVIEW_MAX = 1200;

function pageSurface(w: number, h: number): Surface<ImageBitmap> {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('This browser could not make a drawing surface that large.');
  return {
    ctx: ctx as never,
    toBlob: (type, quality) =>
      new Promise((resolve, reject) =>
        canvas.toBlob((b) => {
          canvas.width = 0;
          canvas.height = 0;
          if (b) resolve(b);
          else reject(new Error('The picture could not be encoded.'));
        }, type, quality),
      ),
  };
}

/**
 * Paint and encode a scene at full size: in a worker when the browser has
 * OffscreenCanvas, else on this page. The worker gets copies of the bitmaps,
 * because transferring the originals would leave nothing to preview.
 */
export async function renderScene(scene: Scene, images: readonly DecodedImage[], type = 'image/png', quality?: number): Promise<Blob> {
  const make =
    typeof OffscreenCanvas === 'undefined'
      ? null
      : workerOrNull(() => new Worker(new URL('../core/image/mockup/draw.worker.ts', import.meta.url), { type: 'module' }));
  if (!make) return render({ bitmaps: images.map((i) => i.bitmap), scene, type, quality }, pageSurface);
  const bitmaps = await Promise.all(images.map((i) => createImageBitmap(i.bitmap)));
  return runOnce<SceneRequest, Blob>(make, { bitmaps, scene, type, quality }, { transfer: bitmaps });
}

let scratch: CanvasRenderingContext2D | null = null;
/** Text widths from a canvas on this page; the worker draws with the same system fonts. */
export function measureText(text: string, size: number, font: string, weight = 400): number {
  scratch ??= document.createElement('canvas').getContext('2d');
  if (!scratch) return text.length * size * 0.55;
  scratch.font = `${weight} ${size}px ${font}`;
  return scratch.measureText(text).width;
}

const CHECKERS: JSX.CSSProperties = {
  'background-image':
    'linear-gradient(45deg, var(--zen-color-border) 25%, transparent 25%, transparent 75%, var(--zen-color-border) 75%), linear-gradient(45deg, var(--zen-color-border) 25%, transparent 25%, transparent 75%, var(--zen-color-border) 75%)',
  'background-size': '16px 16px',
  'background-position': '0 0, 8px 8px',
};

/**
 * The scene, painted small. Pointer handlers get scene pixels, so a page can
 * drag things in the picture's own coordinates whatever the preview's size.
 */
export function ScenePreview(props: {
  scene: Scene;
  images: readonly DecodedImage[];
  label: string;
  transparent?: boolean;
  onPointer?: (kind: 'down' | 'move' | 'up', x: number, y: number, e: PointerEvent) => void;
}) {
  let canvas!: HTMLCanvasElement;
  createEffect(() => {
    const s = props.scene;
    const k = Math.min(1, PREVIEW_MAX / s.width, PREVIEW_MAX / s.height);
    canvas.width = Math.max(1, Math.round(s.width * k));
    canvas.height = Math.max(1, Math.round(s.height * k));
    const ctx = canvas.getContext('2d');
    if (ctx) paintScene(ctx as never, props.images.map((i) => i.bitmap), s, k);
  });
  const at = (kind: 'down' | 'move' | 'up') => (e: PointerEvent) => {
    if (!props.onPointer) return;
    const r = canvas.getBoundingClientRect();
    props.onPointer(kind, ((e.clientX - r.left) / r.width) * props.scene.width, ((e.clientY - r.top) / r.height) * props.scene.height, e);
  };
  return (
    <canvas
      ref={canvas}
      role="img"
      aria-label={props.label}
      class="mx-auto block h-auto max-w-full rounded border border-border"
      style={{ ...(props.transparent ? CHECKERS : {}), ...(props.onPointer ? { 'touch-action': 'none', cursor: 'move' } : {}) }}
      onPointerDown={at('down')}
      onPointerMove={at('move')}
      onPointerUp={at('up')}
    />
  );
}

/** Save a scene as a file, saying in words what was saved, or what went wrong if it could not be. */
export function useSceneDownload() {
  const [busy, setBusy] = createSignal(false);
  const [error, setError] = createSignal('');
  const [saved, setSaved] = createSignal('');
  async function save(scene: Scene, images: readonly DecodedImage[], name: string, type = 'image/png', quality?: number) {
    setBusy(true);
    setError('');
    setSaved('');
    try {
      const blob = await renderScene(scene, images, type, quality);
      download(blob, name, type);
      setSaved(`Saved ${name}, ${kb(blob.size)}.`);
    } catch (err) {
      setError(err instanceof Error && err.message ? err.message : 'The picture could not be made. Try a smaller picture, or another browser.');
    } finally {
      setBusy(false);
    }
  }
  return { busy, error, saved, save };
}

/** What the last save produced, or why it failed. */
export function SaveNote(props: { save: ReturnType<typeof useSceneDownload> }) {
  return (
    <>
      <Show when={props.save.saved()}>
        <p class="m-0 text-sm text-muted" role="status">
          {props.save.saved()}
        </p>
      </Show>
      <Show when={props.save.error()}>
        <ErrorNote>{props.save.error()}</ErrorNote>
      </Show>
    </>
  );
}

const WINDOW_KINDS: readonly FrameKind[] = ['browser', 'macos', 'windows'];

const TEXT_LABEL: Partial<Record<FrameKind, { label: string; placeholder: string; initial: string }>> = {
  browser: { label: 'Address bar text', placeholder: 'yourproduct.com/pricing', initial: 'example.com' },
  macos: { label: 'Window title', placeholder: 'Untitled', initial: '' },
  windows: { label: 'Window title', placeholder: 'Untitled', initial: '' },
};

export default function MockupTool(props: { id: string; kind: FrameKind }) {
  const input = useImageSources({ multiple: false });
  const save = useSceneDownload();
  const windowed = WINDOW_KINDS.includes(props.kind);
  const [chrome, setChrome] = createSignal<Chrome>('light');
  const [density, setDensity] = createSignal<'1' | '2'>('1');
  const [text, setText] = createSignal(TEXT_LABEL[props.kind]?.initial ?? '');
  const [cutout, setCutout] = createSignal<Cutout>(DEFAULTS.cutout);
  const [shadow, setShadow] = createSignal(true);
  const [ground, setGround] = createSignal<'none' | 'colour'>('none');
  const [colour, setColour] = createSignal('#e9edf5');

  const source = () => input.sources()[0] ?? null;
  const scene = createMemo(() => {
    const s = source();
    if (!s) return null;
    return mockupScene(s.image, {
      kind: props.kind,
      chrome: chrome(),
      density: density() === '2' ? 2 : 1,
      text: text(),
      shadow: shadow(),
      background: ground() === 'colour' ? colour() : null,
      cutout: cutout(),
    });
  });
  const tooBig = () => {
    const s = scene();
    return s ? checkOutput(s.width, s.height) : null;
  };
  const label = TEXT_LABEL[props.kind];

  return (
    <div class="space-y-6">
      <div>
        <ImagePicker id={`${props.id}-file`} onFiles={(f) => void input.add(f)} hint="A screenshot in PNG, JPEG or WebP. It is framed in this tab and never uploaded." />
        <Show when={source()}>{(s) => <SourceLine source={s()} />}</Show>
      </div>
      <Show when={input.error()}>
        <ErrorNote>{input.error()}</ErrorNote>
      </Show>

      <Show when={scene()}>
        {(sc) => (
          <>
            <div class="grid grid-cols-[minmax(0,1fr)] gap-4 sm:grid-cols-2">
              <Pills
                label={windowed ? 'Window style' : 'Device colour'}
                options={windowed ? [{ value: 'light', label: 'Light' }, { value: 'dark', label: 'Dark' }] : [{ value: 'light', label: 'Silver' }, { value: 'dark', label: 'Graphite' }]}
                value={chrome()}
                onChange={setChrome}
              />
              <Show when={windowed}>
                <Pills
                  label="Screenshot taken on"
                  options={[{ value: '1', label: 'A standard screen' }, { value: '2', label: 'A Retina or high-DPI screen' }]}
                  value={density()}
                  onChange={setDensity}
                />
              </Show>
              <Show when={props.kind === 'phone'}>
                <Pills
                  label="Camera cut-out"
                  options={[{ value: 'none', label: 'None' }, { value: 'notch', label: 'Notch' }, { value: 'island', label: 'Island' }]}
                  value={cutout()}
                  onChange={setCutout}
                />
              </Show>
            </div>
            <Show when={label}>
              {(l) => <TextField id={`${props.id}-text`} label={l().label} value={text()} placeholder={l().placeholder} onInput={setText} />}
            </Show>
            <div class="grid grid-cols-[minmax(0,1fr)] items-end gap-4 sm:grid-cols-2">
              <Pills label="Background" options={[{ value: 'none', label: 'Transparent' }, { value: 'colour', label: 'A colour' }]} value={ground()} onChange={setGround} />
              <CheckField id={`${props.id}-shadow`} label="Drop shadow" checked={shadow()} onChange={setShadow} />
            </div>
            <Show when={ground() === 'colour'}>
              <ColorField id={`${props.id}-colour`} label="Background colour" value={colour()} onChange={setColour} />
            </Show>

            <ScenePreview scene={sc()} images={[source()!.image]} label="The framed screenshot, as it will be saved" transparent={ground() === 'none'} />

            <PlanNote>
              Result: {sc().width} × {sc().height} pixels, PNG. The screenshot keeps its own {source()!.image.width} × {source()!.image.height} pixels
              {props.kind === 'phone' ? ', with its corners rounded to the screen' : ''}.
            </PlanNote>
            <Show when={tooBig()}>{(t) => <ErrorNote>{t()}</ErrorNote>}</Show>
            <Button onClick={() => void save.save(sc(), [source()!.image], mockupName(source()!.name, props.kind))} disabled={save.busy() || !!tooBig()}>
              {save.busy() ? 'Saving…' : 'Download PNG'}
            </Button>
          </>
        )}
      </Show>
      <SaveNote save={save} />
    </div>
  );
}
