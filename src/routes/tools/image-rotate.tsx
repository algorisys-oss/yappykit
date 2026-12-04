import { createMemo, createSignal, For, Show } from 'solid-js';
import { Button } from '../../lib/zen';
import ToolHero from '../../components/ToolHero';
import { RangeField } from '../../components/DesignControls';
import { Preview } from '../previews/image-rotate';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import {
  ErrorNote, ImagePicker, OutputView, Pills, PlanNote, FORMAT_LABEL, kb,
  formatNote, renderPlans, toOutputs, useImageSources, useJob, type Output, type Source,
} from '../../components/ImageGeometryShell';
import { isQuarterTurn, normalizeAngle, rotatePlan, type RotateFit } from '@core/image/geometry/rotate';
import { geometryName, outputType } from '@core/image/geometry/plan';
import { uniqueNames } from '@core/archive/zip';
import copy from '../../catalogue/image-rotate/copy';

/**
 * Image Rotator (English only; see src/catalogue).
 *
 * One setting is applied to every picture chosen, so a folder of sideways
 * phone photos is one job. A quarter turn is exact and needs no other
 * question. Any other angle does, because the turned picture no longer fills
 * a rectangle: the page asks whether to keep the whole picture or crop the
 * blank corners away, and states the size each choice gives before the button.
 *
 * Photos that only look upright because of an EXIF orientation tag are
 * pointed out: the browser already applies the tag when it decodes, so saving
 * at "Keep as shown" writes the pixels upright and the tag is gone.
 */

type Turn = 'right' | 'left' | 'half' | 'custom' | 'upright';

const TURNS: ReadonlyArray<{ value: Turn; label: string }> = [
  { value: 'right', label: 'Turn right (90° clockwise)' },
  { value: 'left', label: 'Turn left (90° anticlockwise)' },
  { value: 'half', label: 'Upside down (180°)' },
  { value: 'custom', label: 'Any angle (straighten)' },
  { value: 'upright', label: 'Keep as shown (fix the file only)' },
];

const FITS: ReadonlyArray<{ value: RotateFit; label: string }> = [
  { value: 'expand', label: 'Keep the whole picture (canvas grows)' },
  { value: 'crop', label: 'Crop to fill (no corners)' },
];

type Corners = 'transparent' | 'white';
const CORNERS: ReadonlyArray<{ value: Corners; label: string }> = [
  { value: 'transparent', label: 'Transparent' },
  { value: 'white', label: 'White' },
];

const MAX_FILES = 50;

/** EXIF orientation 2 to 8 means the camera stored the pixels turned or mirrored and asked viewers to fix them. */
async function orientationOf(file: File): Promise<number> {
  try {
    const exifr = await import('exifr');
    return (await exifr.orientation(file)) ?? 1;
  } catch {
    return 1;
  }
}

export default function ImageRotate() {
  useSeo('image-rotate', copy);
  const job = useJob();
  const [tags, setTags] = createSignal(new Map<File, number>());
  const input = useImageSources({ multiple: true, max: MAX_FILES, onChange: job.reset });
  const [turn, setTurn] = createSignal<Turn>('right');
  const [custom, setCustom] = createSignal(-2);
  // Straightening a horizon is the common reason for a small angle, and that wants no blank corners.
  const [fit, setFit] = createSignal<RotateFit>('crop');
  const [corners, setCorners] = createSignal<Corners>('transparent');

  async function add(files: File[]) {
    await input.add(files);
    const fresh = input.sources().filter((s) => !tags().has(s.file));
    const found = await Promise.all(fresh.map((s) => orientationOf(s.file)));
    setTags((old) => new Map([...old, ...fresh.map((s, i) => [s.file, found[i]!] as const)]));
  }
  const tagged = () => input.sources().filter((s) => (tags().get(s.file) ?? 1) > 1).length;

  const angle = () => {
    switch (turn()) {
      case 'right': return 90;
      case 'left': return 270;
      case 'half': return 180;
      case 'upright': return 0;
      case 'custom': return Number.isFinite(custom()) ? custom() : 0;
    }
  };
  const quarter = () => isQuarterTurn(angle());
  /** Blank corners only exist when the canvas grows around a tilted picture. */
  const hasCorners = () => !quarter() && fit() === 'expand';
  const fill = () => (hasCorners() && corners() === 'white' ? '#ffffff' : undefined);
  const typeFor = (s: Source) => outputType(s.type, hasCorners() && corners() === 'transparent');
  const planFor = (s: Source) => rotatePlan(s.image.width, s.image.height, angle(), fit(), fill());

  const plans = createMemo(() => input.sources().map((s) => ({ s, plan: planFor(s), type: typeFor(s) })));

  function changeAndReset<T>(set: (v: T) => void) {
    return (v: T) => { job.reset(); set(v); };
  }

  function run() {
    const list = plans();
    if (list.length === 0) return;
    void job.run(async (signal) => {
      const outs: Output[] = [];
      for (const { s, plan, type } of list) {
        const r = await renderPlans([s.image], [plan], type, { signal });
        outs.push(...toOutputs(r, [plan], (_, ext) => geometryName(s.name, 'rotated', ext)));
      }
      // Two photos called IMG_0001.jpg from different folders must not download over each other.
      const names = uniqueNames(outs.map((o) => o.name));
      return outs.map((o, i) => ({ ...o, name: names[i]! }));
    }, 'rotated-images.zip');
  }

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="image-rotate" preview={Preview}>
        {copy.heroNote}
      </ToolHero>

      <div class="mt-8 space-y-6">
        <ImagePicker
          id="rotate-file"
          multiple
          onFiles={(f) => void add(f)}
          hint={`Choose one picture or up to ${MAX_FILES} at once; the same turn is applied to all. Nothing is uploaded.`}
        />

        <Show when={input.error()}>
          <ErrorNote>{input.error()}</ErrorNote>
        </Show>

        <Show when={tagged() > 0}>
          <p class="rounded border border-warning bg-warning-soft p-3 text-sm text-fg" role="status">
            {tagged() === 1 ? 'One photo carries' : `${tagged()} photos carry`} a camera orientation tag: the pixels are stored
            sideways or upside down, and apps are asked to turn them when they show the photo. Some apps ignore the tag, which is
            why a photo can look right on your phone and sideways elsewhere. The previews here already follow the tag. Every
            download is written upright with no tag, so choose "Keep as shown" if the picture already looks right.
          </p>
        </Show>

        <Show when={input.sources().length > 0}>
          <Pills label="How should it turn?" options={TURNS} value={turn()} onChange={changeAndReset(setTurn)} />

          <Show when={turn() === 'custom'}>
            <RangeField id="rotate-angle" label="Angle, clockwise" value={custom()} min={-45} max={45} step={0.5} unit="°" onChange={changeAndReset(setCustom)} />
            <p class="text-xs text-muted">
              Negative turns left. A tilted horizon usually needs between 1 and 5 degrees. Type any angle in the box, such as 135.
            </p>
          </Show>

          <Show when={!quarter()}>
            <Pills label="The turned picture no longer fills a rectangle" options={FITS} value={fit()} onChange={changeAndReset(setFit)} />
            <Show when={fit() === 'expand'}>
              <Pills label="Fill the corners with" options={CORNERS} value={corners()} onChange={changeAndReset(setCorners)} />
            </Show>
          </Show>

          <div class="flex flex-wrap items-start gap-4">
            <For each={input.sources().slice(0, 3)}>
              {(s) => (
                <div class="flex h-32 w-32 items-center justify-center overflow-hidden rounded border border-border bg-surface">
                  <img
                    src={s.url}
                    alt={`${s.name}, turned preview`}
                    class="block max-h-24 max-w-24 transition-transform"
                    style={{ transform: `rotate(${normalizeAngle(angle())}deg)` }}
                  />
                </div>
              )}
            </For>
          </div>

          <PlanNote>
            <Show
              when={plans().length === 1 ? plans()[0]! : null}
              fallback={
                <>
                  <span class="block">Result for {plans().length} pictures:</span>
                  <For each={plans()}>
                    {(p, i) => (
                      <span class="flex flex-wrap items-center gap-x-2 break-words">
                        <span>{p.s.name}: {p.plan.width} × {p.plan.height}, {FORMAT_LABEL[p.type]}</span>
                        <button type="button" class="cursor-pointer border-0 bg-transparent p-0 text-xs text-accent underline" onClick={() => input.remove(i())} aria-label={`Remove ${p.s.name}`}>
                          Remove
                        </button>
                      </span>
                    )}
                  </For>
                </>
              }
            >
              {(p) => (
                <>
                  Result: {p().plan.width} × {p().plan.height} pixels, {FORMAT_LABEL[p().type]} (the original is {p().s.image.width} × {p().s.image.height}, {kb(p().s.bytes)}).{' '}
                  {formatNote(p().s.type, p().type) ?? ''}
                </>
              )}
            </Show>
          </PlanNote>

          <Button onClick={run} disabled={job.busy()}>
            {job.busy() ? 'Turning…' : plans().length > 1 ? `Turn ${plans().length} pictures` : 'Turn the picture'}
          </Button>
        </Show>

        <Show when={job.error()}>
          <ErrorNote>{job.error()}</ErrorNote>
        </Show>

        <Show when={job.outputs().length > 0}>
          <OutputView outputs={job.outputs()} zip={job.zip()} transparent={hasCorners() && corners() === 'transparent'} />
        </Show>
      </div>
      <ToolContent route="image-rotate" copy={copy} />
    </main>
  );
}
