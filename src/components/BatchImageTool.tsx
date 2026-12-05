import { createMemo, createSignal, For, onCleanup, Show, type JSX } from 'solid-js';
import { Button } from '../lib/zen';
import ToolHero from './ToolHero';
import ToolContent from '../routes/tool-content';
import { CheckField, NumberField } from './DesignControls';
import { ErrorNote, ImagePicker, Pills, PlanNote, kb, renderPlans } from './ImageGeometryShell';
import { useSeo } from '../lib/seo';
import type { AnyToolKey } from '../i18n/routes';
import type { ToolCopy } from '../catalogue/types';
import { decodeImage } from '@core/image/canvas-codec';
import { runOnce, workerOrNull } from '@core/workers/once';
import { buildZip, type ZipItem } from '@core/archive/zip-build';
import { checkOutput, checkSource, extFor } from '@core/image/geometry/plan';
import {
  ANCHORS, batchName, batchOutputType, batchPlan, summarise,
  type Anchor, type BatchSteps, type FormatChoice, type ResizeStep, type Turn,
} from '@core/image/batch/plan';

/**
 * The page of the batch image tools (Batch Image Processor, Batch Resize,
 * Batch Crop, Rotate & Flip): many pictures in, the same few steps applied to
 * each, one ZIP out. Each tool shows only the steps it is about; the pipeline
 * underneath is the same pure plan (core/image/batch/plan).
 *
 * Pictures are read only for their size when they are added and decoded again
 * one at a time when the batch runs, so a folder of 200 phone photos never
 * sits in memory at once. Each picture is drawn and encoded in the geometry
 * painter's worker; the ZIP is written in the ZIP creator's worker.
 */

export interface BatchImageToolProps {
  tool: AnyToolKey;
  copy: ToolCopy;
  preview: () => JSX.Element;
  /** Added to each file name: holiday.jpg becomes holiday-<suffix>.jpg. */
  suffix: string;
  zipName: string;
  show: { resize?: boolean; crop?: boolean; turn?: boolean; format?: boolean };
  /** The verb on the button: "Resize" gives "Resize 3 pictures". */
  verb: string;
  initial?: Partial<{ resize: ResizeMode; crop: CropChoice; format: FormatChoice }>;
}

type ResizeMode = 'none' | 'fit' | 'exact' | 'percent';
type CropChoice = 'none' | '1:1' | '4:5' | '3:4' | '2:3' | '3:2' | '4:3' | '16:9' | '9:16';

const MAX_FILES = 200;

const RATIOS: Record<Exclude<CropChoice, 'none'>, number> = {
  '1:1': 1, '4:5': 4 / 5, '3:4': 3 / 4, '2:3': 2 / 3, '3:2': 3 / 2, '4:3': 4 / 3, '16:9': 16 / 9, '9:16': 9 / 16,
};

const CROPS: ReadonlyArray<{ value: CropChoice; label: string }> = [
  { value: '1:1', label: '1:1 Square' },
  { value: '4:5', label: '4:5 Portrait post' },
  { value: '3:4', label: '3:4' },
  { value: '2:3', label: '2:3 Print' },
  { value: '3:2', label: '3:2 Photo' },
  { value: '4:3', label: '4:3' },
  { value: '16:9', label: '16:9 Widescreen' },
  { value: '9:16', label: '9:16 Story' },
];

const RESIZES: ReadonlyArray<{ value: ResizeMode; label: string }> = [
  { value: 'fit', label: 'Fit within a size' },
  { value: 'exact', label: 'Exact size' },
  { value: 'percent', label: 'Percentage' },
];

type FitPreset = '3840' | '1920' | '1280' | '400' | 'custom';
const FIT_PRESETS: ReadonlyArray<{ value: FitPreset; label: string }> = [
  { value: '1920', label: 'Web (1920 px)' },
  { value: '1280', label: 'Email (1280 px)' },
  { value: '400', label: 'Thumbnail (400 px)' },
  { value: '3840', label: '4K (3840 px)' },
  { value: 'custom', label: 'Custom' },
];

const TURNS: ReadonlyArray<{ value: `${Turn}`; label: string }> = [
  { value: '0', label: 'No turn' },
  { value: '90', label: 'Turn right' },
  { value: '180', label: 'Upside down' },
  { value: '270', label: 'Turn left' },
];

const FORMATS: ReadonlyArray<{ value: FormatChoice; label: string }> = [
  { value: 'keep', label: 'Keep each format' },
  { value: 'image/jpeg', label: 'JPEG' },
  { value: 'image/png', label: 'PNG' },
  { value: 'image/webp', label: 'WebP' },
];

const ANCHOR_WORDS: Record<Anchor, string> = {
  'top-left': 'top left', top: 'top', 'top-right': 'top right', left: 'left', centre: 'centre', right: 'right',
  'bottom-left': 'bottom left', bottom: 'bottom', 'bottom-right': 'bottom right',
};

interface Picked {
  file: File;
  name: string;
  type: string;
  width: number;
  height: number;
}

interface Made {
  name: string;
  blob: Blob;
  url: string;
  width: number;
  height: number;
}

const plural = (n: number, one: string, many = `${one}s`) => `${n.toLocaleString('en')} ${n === 1 ? one : many}`;
const LINK = 'inline-flex min-h-11 items-center rounded bg-accent px-4 py-2 text-sm font-medium text-accent-fg no-underline';
const ROW = 'flex flex-wrap items-center gap-2 rounded border border-border bg-surface p-2';
const SMALL = 'cursor-pointer rounded border border-border bg-transparent px-2 py-1 text-xs text-fg';

/** Where to keep the crop: nine buttons laid out like the picture. */
function AnchorGrid(props: { value: Anchor; onChange: (a: Anchor) => void; label: string }) {
  return (
    <div>
      <p class="mb-2 text-sm font-medium">{props.label}</p>
      <div class="grid w-max grid-cols-3 gap-1" role="group" aria-label={props.label}>
        <For each={ANCHORS}>
          {(a) => (
            <button
              type="button"
              aria-pressed={props.value === a}
              aria-label={`Keep the ${ANCHOR_WORDS[a]}`}
              title={`Keep the ${ANCHOR_WORDS[a]}`}
              onClick={() => props.onChange(a)}
              class={`h-9 w-9 cursor-pointer rounded border ${props.value === a ? 'border-accent bg-accent' : 'border-border bg-surface hover:border-accent'}`}
            />
          )}
        </For>
      </div>
    </div>
  );
}

export default function BatchImageTool(props: BatchImageToolProps) {
  useSeo(props.tool, props.copy);
  const [picked, setPicked] = createSignal<Picked[]>([]);
  const [readError, setReadError] = createSignal('');
  const [reading, setReading] = createSignal(false);

  const [resize, setResize] = createSignal<ResizeMode>(props.initial?.resize ?? (props.show.resize ? 'fit' : 'none'));
  const [fitPreset, setFitPreset] = createSignal<FitPreset>('1920');
  const [fitW, setFitW] = createSignal(1920);
  const [fitH, setFitH] = createSignal(1920);
  const [enlarge, setEnlarge] = createSignal(false);
  const [exactW, setExactW] = createSignal(1080);
  const [exactH, setExactH] = createSignal(1080);
  const [percent, setPercent] = createSignal(50);
  const [crop, setCrop] = createSignal<CropChoice>(props.initial?.crop ?? 'none');
  const [anchor, setAnchor] = createSignal<Anchor>('centre');
  const [turn, setTurn] = createSignal<`${Turn}`>('0');
  const [mirror, setMirror] = createSignal(false);
  const [flip, setFlip] = createSignal(false);
  const [format, setFormat] = createSignal<FormatChoice>(props.initial?.format ?? 'keep');

  const [made, setMade] = createSignal<Made[]>([]);
  const [zip, setZip] = createSignal<{ url: string; bytes: number } | null>(null);
  const [failed, setFailed] = createSignal<string[]>([]);
  const [progress, setProgress] = createSignal<string | null>(null);
  const [runError, setRunError] = createSignal('');
  let current: AbortController | null = null;

  const clearResult = () => {
    current?.abort();
    current = null;
    for (const m of made()) URL.revokeObjectURL(m.url);
    const z = zip();
    if (z) URL.revokeObjectURL(z.url);
    setMade([]);
    setZip(null);
    setFailed([]);
    setProgress(null);
    setRunError('');
  };
  onCleanup(clearResult);
  const set = <T,>(f: (v: T) => void) => (v: T) => {
    clearResult();
    f(v);
  };

  async function add(files: File[]) {
    if (!files.length) return;
    clearResult();
    setReading(true);
    setReadError('');
    const fresh: Picked[] = [];
    const problems: string[] = [];
    for (const file of files) {
      try {
        // Decoded only to learn the size, then let go: the batch run decodes each again in turn.
        const image = await decodeImage(file);
        const { width, height } = image;
        image.close();
        const tooBig = checkSource(width, height);
        if (tooBig) problems.push(`${file.name}: ${tooBig}`);
        else fresh.push({ file, name: file.name || 'image', type: file.type, width, height });
      } catch {
        problems.push(`${file.name || 'A file'} could not be read as a picture.`);
      }
    }
    const all = [...picked(), ...fresh];
    if (all.length > MAX_FILES) problems.push(`Only the first ${MAX_FILES} pictures were kept. Run the rest as a second batch.`);
    setPicked(all.slice(0, MAX_FILES));
    setReadError(problems.join(' '));
    setReading(false);
  }

  const fitBox = (): { w: number | null; h: number | null } => {
    const p = fitPreset();
    if (p !== 'custom') return { w: Number(p), h: Number(p) };
    return { w: fitW() > 0 ? fitW() : null, h: fitH() > 0 ? fitH() : null };
  };

  const steps = createMemo<BatchSteps>(() => {
    let r: ResizeStep = { kind: 'none' };
    if (props.show.resize) {
      if (resize() === 'fit') r = { kind: 'fit', width: fitBox().w, height: fitBox().h, enlarge: enlarge() };
      else if (resize() === 'exact') r = { kind: 'exact', width: Math.max(1, exactW()), height: Math.max(1, exactH()), anchor: anchor() };
      else if (resize() === 'percent') r = { kind: 'percent', percent: Math.min(400, Math.max(1, percent())) };
    }
    const c = crop();
    return {
      turn: props.show.turn ? (Number(turn()) as Turn) : 0,
      mirror: props.show.turn ? mirror() : false,
      flip: props.show.turn ? flip() : false,
      crop: props.show.crop && c !== 'none' ? { ratio: RATIOS[c], anchor: anchor() } : null,
      resize: r,
    };
  });

  const typeOf = (p: Picked) => batchOutputType(p.type, props.show.format ? format() : 'keep');
  const plans = createMemo(() => picked().map((p) => batchPlan({ width: p.width, height: p.height }, steps(), typeOf(p))));
  const summary = createMemo(() => summarise(plans()));
  const tooBig = createMemo(() => plans().map((p) => checkOutput(p.width, p.height)).find(Boolean) ?? null);
  const nothingToDo = () => {
    const s = steps();
    return s.turn === 0 && !s.mirror && !s.flip && !s.crop && s.resize.kind === 'none' && (!props.show.format || format() === 'keep');
  };

  async function run() {
    clearResult();
    const list = picked();
    const mine = new AbortController();
    current = mine;
    const out: Made[] = [];
    const bad: string[] = [];
    try {
      for (let i = 0; i < list.length; i++) {
        if (mine.signal.aborted) return;
        setProgress(`Working on picture ${i + 1} of ${list.length}…`);
        const p = list[i]!;
        try {
          const image = await decodeImage(p.file);
          try {
            const type = typeOf(p);
            const plan = batchPlan({ width: image.width, height: image.height }, steps(), type);
            const r = await renderPlans([image], [plan.plan], type, { signal: mine.signal });
            const blob = r.blobs[0]!;
            out.push({ name: p.name, blob, url: '', width: plan.width, height: plan.height });
          } finally {
            image.close();
          }
        } catch (err) {
          if (mine.signal.aborted) return;
          bad.push(`${p.name}${err instanceof Error && err.message ? `: ${err.message}` : ''}`);
        }
      }
      // Names are fixed once every type is known: the encoder may have written PNG for a WebP request.
      const names = batchName(out.map((o) => o.name), props.suffix, out.map((o) => extFor(o.blob.type)));
      const ready = out.map((o, i) => ({ ...o, name: names[i]!, url: URL.createObjectURL(o.blob) }));
      setMade(ready);
      setFailed(bad);
      if (ready.length > 1) {
        setProgress('Writing the ZIP…');
        const make = workerOrNull(() => new Worker(new URL('../core/archive/zip-build.worker.ts', import.meta.url), { type: 'module' }));
        const bytes = await runOnce<ZipItem[], Uint8Array>(make, ready.map((o) => ({ path: o.name, file: o.blob })), {
          fallback: buildZip,
          signal: mine.signal,
        });
        if (mine.signal.aborted) return;
        const blob = new Blob([bytes as BlobPart], { type: 'application/zip' });
        setZip({ url: URL.createObjectURL(blob), bytes: blob.size });
      }
    } catch (err) {
      if (!mine.signal.aborted) setRunError(err instanceof Error && err.message !== 'Cancelled' ? err.message : 'The batch could not be finished.');
    } finally {
      if (current === mine) setProgress(null);
    }
  }

  const changes = () => {
    const s = summary();
    const parts: string[] = [];
    if (s.sizes.length === 1) parts.push(`Every picture comes out ${s.sizes[0]} pixels.`);
    else if (s.sizes.length <= 3) parts.push(`Sizes: ${s.sizes.join(', ')} pixels.`);
    else parts.push(`${s.sizes.length} different sizes, each keeping its own shape.`);
    if (s.kept) parts.push(`${plural(s.kept, 'picture is', 'pictures are')} already smaller than that and ${s.kept === 1 ? 'keeps its' : 'keep their'} size.`);
    if (s.cropped) parts.push(`${plural(s.cropped, 'picture loses', 'pictures lose')} some edge to the crop.`);
    if (s.enlarged) parts.push(`${plural(s.enlarged, 'picture is', 'pictures are')} enlarged, which adds no detail.`);
    return parts.join(' ');
  };

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={props.copy.heroTitle} tool={props.tool} preview={props.preview}>
        {props.copy.heroNote}
      </ToolHero>

      <div class="mt-8 space-y-6">
        <ImagePicker
          id={`${props.tool}-files`}
          multiple
          onFiles={(f) => void add(f)}
          hint={`Choose up to ${MAX_FILES} pictures at once: JPEG, PNG, WebP, HEIC and most others. You can add more later. Nothing is uploaded.`}
        />
        <Show when={reading()}>
          <p class="text-sm text-muted" role="status">Reading the pictures…</p>
        </Show>
        <Show when={readError()}>
          <ErrorNote>{readError()}</ErrorNote>
        </Show>

        <Show when={picked().length > 0}>
          <div class="space-y-2">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <p class="m-0 text-sm font-medium">{plural(picked().length, 'picture')} chosen</p>
              <button type="button" class={SMALL} onClick={() => { clearResult(); setPicked([]); setReadError(''); }}>
                Remove all
              </button>
            </div>
            <ul class="m-0 max-h-56 list-none space-y-1 overflow-y-auto p-0">
              <For each={picked()}>
                {(p, i) => (
                  <li class={ROW}>
                    <span class="min-w-0 flex-1 break-words text-xs text-fg">
                      {p.name}, {p.width} × {p.height}, {kb(p.file.size)}
                    </span>
                    <button
                      type="button"
                      class={SMALL}
                      aria-label={`Remove ${p.name}`}
                      onClick={() => { clearResult(); setPicked(picked().filter((_, j) => j !== i())); }}
                    >
                      Remove
                    </button>
                  </li>
                )}
              </For>
            </ul>
          </div>

          <Show when={props.show.turn}>
            <div class="space-y-3">
              <Pills label="Turn every picture" options={TURNS} value={turn()} onChange={set(setTurn)} />
              <div class="flex flex-wrap gap-x-6">
                <CheckField id={`${props.tool}-mirror`} label="Mirror (left to right)" checked={mirror()} onChange={set(setMirror)} />
                <CheckField id={`${props.tool}-flip`} label="Flip upside down" checked={flip()} onChange={set(setFlip)} />
              </div>
              <p class="m-0 text-xs text-muted">
                A photo that only looked upright because of its camera's orientation tag is stood upright first, so the turn starts from what you see.
              </p>
            </div>
          </Show>

          <Show when={props.show.crop}>
            <div class="space-y-3">
              <Pills
                label="Crop every picture to"
                options={props.show.resize || props.show.turn ? [{ value: 'none' as CropChoice, label: 'No crop' }, ...CROPS] : CROPS}
                value={crop()}
                onChange={set(setCrop)}
              />
              <Show when={crop() !== 'none'}>
                <AnchorGrid label="Which part to keep" value={anchor()} onChange={set(setAnchor)} />
              </Show>
            </div>
          </Show>

          <Show when={props.show.resize}>
            <div class="space-y-3">
              <Pills
                label="Resize"
                options={props.show.crop || props.show.turn ? [{ value: 'none' as ResizeMode, label: 'Keep the size' }, ...RESIZES] : RESIZES}
                value={resize()}
                onChange={set(setResize)}
              />
              <Show when={resize() === 'fit'}>
                <Pills label="Longest side at most" options={FIT_PRESETS} value={fitPreset()} onChange={set(setFitPreset)} />
                <Show when={fitPreset() === 'custom'}>
                  <div class="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <NumberField id={`${props.tool}-fit-w`} label="Width at most" unit="px" min={1} step={1} value={fitW()} onChange={set(setFitW)} hint="0 for any" />
                    <NumberField id={`${props.tool}-fit-h`} label="Height at most" unit="px" min={1} step={1} value={fitH()} onChange={set(setFitH)} hint="0 for any" />
                  </div>
                </Show>
                <CheckField id={`${props.tool}-enlarge`} label="Also enlarge smaller pictures" checked={enlarge()} onChange={set(setEnlarge)} />
              </Show>
              <Show when={resize() === 'exact'}>
                <div class="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <NumberField id={`${props.tool}-exact-w`} label="Width" unit="px" min={1} step={1} value={exactW()} onChange={set(setExactW)} />
                  <NumberField id={`${props.tool}-exact-h`} label="Height" unit="px" min={1} step={1} value={exactH()} onChange={set(setExactH)} />
                </div>
                <Show when={!props.show.crop || crop() === 'none'}>
                  <AnchorGrid label="Which part to keep when the shape differs" value={anchor()} onChange={set(setAnchor)} />
                </Show>
              </Show>
              <Show when={resize() === 'percent'}>
                <NumberField id={`${props.tool}-percent`} label="Percent of the original size" unit="%" min={1} step={1} value={percent()} onChange={set(setPercent)} />
              </Show>
            </div>
          </Show>

          <Show when={props.show.format}>
            <Pills label="Save as" options={FORMATS} value={format()} onChange={set(setFormat)} />
          </Show>

          <PlanNote>
            {changes()} Camera details, GPS location and other metadata are left out of every file, because each picture is drawn again from its pixels.
          </PlanNote>

          <Show when={tooBig()}>
            <ErrorNote>{tooBig()}</ErrorNote>
          </Show>

          <Button onClick={() => void run()} disabled={progress() !== null || !!tooBig() || nothingToDo()}>
            {progress() ?? `${props.verb} ${plural(picked().length, 'picture')}`}
          </Button>
          <Show when={nothingToDo()}>
            <p class="m-0 text-xs text-muted">Choose at least one change above.</p>
          </Show>
        </Show>

        <Show when={runError()}>
          <ErrorNote>{runError()}</ErrorNote>
        </Show>

        <Show when={made().length > 0}>
          <div class="space-y-3">
            <p class="rounded border border-success bg-success-soft p-3 text-sm text-fg" role="status">
              {made().length === 1 ? '1 picture ready' : `${plural(made().length, 'picture')} ready`}
              {zip() ? `, ${kb(zip()!.bytes)} as one ZIP` : ''}.
            </p>
            <Show when={failed().length}>
              <ErrorNote>Could not make: {failed().join('; ')}.</ErrorNote>
            </Show>
            <Show
              when={zip()}
              fallback={
                <a href={made()[0]!.url} download={made()[0]!.name} class={LINK}>
                  Download {made()[0]!.name}
                </a>
              }
            >
              {(z) => (
                <a href={z().url} download={props.zipName} class={LINK}>
                  Download all (.zip)
                </a>
              )}
            </Show>
            <ul class="m-0 max-h-72 list-none space-y-1 overflow-y-auto p-0">
              <For each={made()}>
                {(m) => (
                  <li class={ROW}>
                    <span class="min-w-0 flex-1 break-words text-xs text-fg">
                      {m.name}: {m.width} × {m.height}, {kb(m.blob.size)}
                    </span>
                    <Show when={made().length > 1}>
                      <a href={m.url} download={m.name} class={SMALL} aria-label={`Download ${m.name}`}>
                        Download
                      </a>
                    </Show>
                  </li>
                )}
              </For>
            </ul>
          </div>
        </Show>
      </div>
      <ToolContent route={props.tool} copy={props.copy} />
    </main>
  );
}
