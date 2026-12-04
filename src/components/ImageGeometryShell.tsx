import { createSignal, For, onCleanup, Show, type JSX } from 'solid-js';
import { useI18n } from '../i18n/runtime';
import { usePasteImages } from '../lib/paste';
import { decodeImage, type DecodedImage } from '@core/image/canvas-codec';
import { runOnce, workerOrNull } from '@core/workers/once';
import { render, type RenderRequest, type RenderResult, type Surface } from '@core/image/geometry/paint';
import { buildZip, type ZipItem } from '@core/archive/zip-build';
import { checkSource, extFor, type CanvasPlan, type OutputType } from '@core/image/geometry/plan';

/**
 * The parts the image geometry tools share (flip, rotate, rounded corners,
 * circle crop, border, split, combine, dimensions): picking or pasting
 * pictures, decoding them with the size cap stated, drawing a plan in a
 * worker, and handing the results back as downloads. Each tool keeps its own
 * controls; only the plumbing around them lives here.
 */

export interface Source {
  file: File;
  name: string;
  type: string;
  bytes: number;
  image: DecodedImage;
  /** An object URL of the original file, for showing it on the page. */
  url: string;
}

export interface Output {
  blob: Blob;
  url: string;
  name: string;
  bytes: number;
  width: number;
  height: number;
  type: string;
}

export const kb = (n: number) =>
  n < 1024 * 1024 ? `${(n / 1024).toFixed(1)} KB` : `${(n / 1024 / 1024).toFixed(2)} MB`;

export const FORMAT_LABEL: Record<string, string> = { 'image/jpeg': 'JPEG', 'image/png': 'PNG', 'image/webp': 'WebP' };

/** Why the download is not in the format that came in, or null when it is. */
export function formatNote(inputType: string, out: OutputType): string | null {
  if (inputType === out) return null;
  if (inputType === 'image/jpeg' && out === 'image/png') return 'Saved as PNG, because JPEG cannot hold transparent pixels.';
  return `Saved as ${FORMAT_LABEL[out]}, because a browser cannot write ${inputType ? inputType.replace('image/', '').toUpperCase() : 'that format'}.`;
}

/** Pictures picked or pasted, decoded once, released when replaced or when the page goes. */
export function useImageSources(opts: { multiple: boolean; onChange?: () => void; max?: number }) {
  const [sources, setSources] = createSignal<Source[]>([]);
  const [error, setError] = createSignal('');
  const [busy, setBusy] = createSignal(false);

  const release = (list: Source[]) => {
    for (const s of list) {
      s.image.close();
      URL.revokeObjectURL(s.url);
    }
  };
  onCleanup(() => release(sources()));

  async function add(files: File[]) {
    if (files.length === 0) return;
    setError('');
    setBusy(true);
    opts.onChange?.();
    const picked = opts.multiple ? files : files.slice(0, 1);
    const fresh: Source[] = [];
    const problems: string[] = [];
    for (const file of picked) {
      try {
        const image = await decodeImage(file);
        const tooBig = checkSource(image.width, image.height);
        if (tooBig) {
          image.close();
          problems.push(`${file.name}: ${tooBig}`);
          continue;
        }
        fresh.push({ file, name: file.name, type: file.type, bytes: file.size, image, url: URL.createObjectURL(file) });
      } catch {
        problems.push(`${file.name || 'That file'} could not be read as a picture. It may be damaged, or a format this browser cannot open.`);
      }
    }
    if (opts.multiple) {
      const all = [...sources(), ...fresh];
      const max = opts.max ?? Infinity;
      if (all.length > max) {
        release(all.slice(max));
        problems.push(`Only the first ${max} pictures were kept.`);
      }
      setSources(all.slice(0, max));
    } else if (fresh.length > 0) {
      release(sources());
      setSources(fresh);
    }
    setError(problems.join(' '));
    setBusy(false);
  }

  function remove(index: number) {
    opts.onChange?.();
    const list = sources();
    release([list[index]!]);
    setSources(list.filter((_, i) => i !== index));
  }

  function move(index: number, by: -1 | 1) {
    const list = [...sources()];
    const to = index + by;
    if (to < 0 || to >= list.length) return;
    opts.onChange?.();
    [list[index], list[to]] = [list[to]!, list[index]!];
    setSources(list);
  }

  return { sources, error, setError, busy, add, remove, move };
}

/** Download links that are revoked when replaced and when the page goes. */
export function useOutputs() {
  const [outputs, setOutputs] = createSignal<Output[]>([]);
  const [zip, setZip] = createSignal<{ url: string; name: string; bytes: number } | null>(null);
  const clear = () => {
    for (const o of outputs()) URL.revokeObjectURL(o.url);
    const z = zip();
    if (z) URL.revokeObjectURL(z.url);
    setOutputs([]);
    setZip(null);
  };
  onCleanup(clear);
  return { outputs, setOutputs, zip, setZip, clear };
}

/**
 * One run of a tool: busy while it works, its error in words, its downloads.
 * Changing a setting calls reset, which cancels a run in flight and drops a
 * result that no longer matches what the controls say.
 */
export function useJob() {
  const outs = useOutputs();
  const [busy, setBusy] = createSignal(false);
  const [error, setError] = createSignal('');
  let current: AbortController | null = null;
  onCleanup(() => current?.abort());

  function reset() {
    current?.abort();
    current = null;
    setBusy(false);
    setError('');
    outs.clear();
  }

  async function run(work: (signal: AbortSignal) => Promise<Output[]>, zipName?: string) {
    reset();
    const mine = new AbortController();
    current = mine;
    setBusy(true);
    try {
      const outputs = await work(mine.signal);
      if (mine.signal.aborted) return;
      outs.setOutputs(outputs);
      if (zipName && outputs.length > 1) {
        const blob = await zipOutputs(outputs);
        if (mine.signal.aborted) return;
        outs.setZip({ url: URL.createObjectURL(blob), name: zipName, bytes: blob.size });
      }
    } catch (err) {
      if (mine.signal.aborted) return;
      setError(err instanceof Error && err.message && err.message !== 'Cancelled' ? err.message : 'The picture could not be made. Try a smaller picture, or another browser.');
    } finally {
      if (current === mine) setBusy(false);
    }
  }

  return { outputs: outs.outputs, zip: outs.zip, busy, error, run, reset };
}

function pageSurface(w: number, h: number): Surface<CanvasImageSource> {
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
          // Let go of the pixels now rather than whenever the canvas is collected.
          canvas.width = 0;
          canvas.height = 0;
          if (b) resolve(b);
          else reject(new Error('The picture could not be encoded.'));
        }, type, quality),
      ),
  };
}

/**
 * Paint and encode plans in a worker when the browser has OffscreenCanvas,
 * else on this page. The worker gets copies of the bitmaps, because
 * transferring the originals would leave nothing to draw the next time.
 */
export async function renderPlans(
  images: readonly DecodedImage[],
  plans: CanvasPlan[],
  type: OutputType,
  options: { signal?: AbortSignal } = {},
): Promise<RenderResult> {
  const quality = type === 'image/png' ? undefined : 0.92;
  const make =
    typeof OffscreenCanvas === 'undefined'
      ? null
      : workerOrNull(() => new Worker(new URL('../core/image/geometry/paint.worker.ts', import.meta.url), { type: 'module' }));
  if (!make) return render({ bitmaps: images.map((i) => i.bitmap as CanvasImageSource), plans, type, quality }, pageSurface);
  const bitmaps = await Promise.all(images.map((i) => createImageBitmap(i.bitmap)));
  return runOnce<RenderRequest, RenderResult>(make, { bitmaps, plans, type, quality }, { transfer: bitmaps, signal: options.signal });
}

/** One ZIP of the finished pictures, written by the ZIP creator's worker. */
export async function zipOutputs(outputs: readonly Output[]): Promise<Blob> {
  const make = workerOrNull(() => new Worker(new URL('../core/archive/zip-build.worker.ts', import.meta.url), { type: 'module' }));
  const bytes = await runOnce<ZipItem[], Uint8Array>(make, outputs.map((o) => ({ path: o.name, file: o.blob })), { fallback: buildZip });
  return new Blob([bytes as BlobPart], { type: 'application/zip' });
}

/** Turn rendered blobs into downloads named for the type each one really is. */
export function toOutputs(result: RenderResult, plans: CanvasPlan[], nameFor: (index: number, ext: string) => string): Output[] {
  return result.blobs.map((blob, i) => ({
    blob,
    url: URL.createObjectURL(blob),
    name: nameFor(i, extFor(blob.type)),
    bytes: blob.size,
    width: plans[i]!.width,
    height: plans[i]!.height,
    type: blob.type,
  }));
}

export function ImagePicker(props: { id: string; multiple?: boolean; onFiles: (files: File[]) => void; hint?: string }) {
  const { m } = useI18n();
  usePasteImages((files) => props.onFiles(files));
  return (
    <div>
      <label class="mb-2 block text-sm font-medium" for={props.id}>
        {props.multiple ? 'Choose images' : 'Choose an image'}
      </label>
      <input
        id={props.id}
        type="file"
        accept="image/*,.heic,.heif"
        multiple={props.multiple}
        onChange={(e) => {
          const files = [...(e.currentTarget.files ?? [])];
          e.currentTarget.value = '';
          props.onFiles(files);
        }}
        class="box-border block w-full min-w-0 cursor-pointer rounded border border-border bg-surface p-2 text-sm text-fg file:me-3 file:cursor-pointer file:rounded file:border-0 file:bg-accent file:px-3 file:py-1.5 file:text-accent-fg"
      />
      <p class="mt-2 text-xs text-muted">
        {props.hint ?? 'JPEG, PNG, WebP, HEIC and most other pictures your browser can open. Nothing is uploaded.'}
      </p>
      <p class="mt-2 text-xs text-muted">{m.content.pasteHint}</p>
    </div>
  );
}

export function ErrorNote(props: { children: JSX.Element }) {
  return (
    <p class="rounded border border-danger bg-danger-soft p-3 text-sm text-fg" role="alert">
      {props.children}
    </p>
  );
}

/** A row of choices as pill buttons, the way Image Crop offers its ratios. */
export function Pills<T extends string>(props: {
  label: string;
  options: ReadonlyArray<{ value: T; label: string }>;
  value: T;
  onChange: (v: T) => void;
}) {
  return (
    <div>
      <p class="mb-2 text-sm font-medium">{props.label}</p>
      <div class="flex flex-wrap gap-2" role="group" aria-label={props.label}>
        <For each={props.options}>
          {(o) => (
            <button
              type="button"
              aria-pressed={props.value === o.value}
              onClick={() => props.onChange(o.value)}
              class={`min-h-9 cursor-pointer rounded-full border px-3 py-1.5 text-xs font-medium transition ${
                props.value === o.value ? 'border-accent bg-accent text-accent-fg' : 'border-border bg-surface text-fg'
              }`}
            >
              {o.label}
            </button>
          )}
        </For>
      </div>
    </div>
  );
}

/** What will come out, stated before the button so the download holds no surprise. */
export function PlanNote(props: { children: JSX.Element }) {
  return (
    <p class="rounded border border-border bg-surface p-3 text-sm text-fg" role="status">
      {props.children}
    </p>
  );
}

const LINK =
  'inline-flex min-h-11 items-center rounded bg-accent px-4 py-2 text-sm font-medium text-accent-fg no-underline';
const GHOST_LINK =
  'inline-flex min-h-9 items-center rounded border border-border px-3 py-1.5 text-xs font-medium text-fg no-underline transition hover:border-accent';

/** The finished pictures: one big preview and link, or a ZIP and a list for several. */
export function OutputView(props: {
  outputs: Output[];
  zip?: { url: string; name: string; bytes: number } | null;
  /** Shown on a checkered ground so transparent corners are visible as such. */
  transparent?: boolean;
}) {
  const one = () => (props.outputs.length === 1 ? props.outputs[0]! : null);
  const ground = () =>
    props.transparent
      ? {
          'background-image':
            'linear-gradient(45deg, var(--zen-color-border) 25%, transparent 25%, transparent 75%, var(--zen-color-border) 75%), linear-gradient(45deg, var(--zen-color-border) 25%, transparent 25%, transparent 75%, var(--zen-color-border) 75%)',
          'background-size': '16px 16px',
          'background-position': '0 0, 8px 8px',
        }
      : {};
  return (
    <div class="space-y-3">
      <Show
        when={one()}
        fallback={
          <>
            <p class="rounded border border-success bg-success-soft p-3 text-sm text-fg" role="status">
              {props.outputs.length} pictures ready
              {props.zip ? `, ${kb(props.zip.bytes)} as one ZIP` : ''}.
            </p>
            <Show when={props.zip}>
              {(z) => (
                <a href={z().url} download={z().name} class={LINK}>
                  Download all (.zip)
                </a>
              )}
            </Show>
            <ul class="m-0 grid list-none grid-cols-2 gap-3 p-0 sm:grid-cols-3">
              <For each={props.outputs}>
                {(o) => (
                  <li class="min-w-0 space-y-1">
                    <img src={o.url} alt={o.name} class="block max-h-40 max-w-full rounded border border-border" style={ground()} />
                    <p class="m-0 break-words text-xs text-muted">
                      {o.width} × {o.height} · {kb(o.bytes)}
                    </p>
                    <a href={o.url} download={o.name} class={GHOST_LINK}>
                      Download
                    </a>
                  </li>
                )}
              </For>
            </ul>
          </>
        }
      >
        {(o) => (
          <>
            <p class="rounded border border-success bg-success-soft p-3 text-sm text-fg" role="status">
              Done: {o().width} × {o().height} pixels, {kb(o().bytes)} {FORMAT_LABEL[o().type] ?? ''}.
            </p>
            <img src={o().url} alt={o().name} class="block max-h-72 max-w-full rounded border border-border" style={ground()} />
            <div>
              <a href={o().url} download={o().name} class={LINK}>
                Download {o().name}
              </a>
            </div>
          </>
        )}
      </Show>
    </div>
  );
}

/** One line about the picture that came in. */
export function SourceLine(props: { source: Source }) {
  return (
    <p class="mt-2 break-words text-xs text-muted">
      {props.source.name || 'Pasted picture'}: {props.source.image.width} × {props.source.image.height} pixels, {kb(props.source.bytes)}
    </p>
  );
}
