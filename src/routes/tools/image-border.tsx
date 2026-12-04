import { createMemo, createSignal, Show } from 'solid-js';
import { Button } from '../../lib/zen';
import ToolHero from '../../components/ToolHero';
import { ColorField, NumberField } from '../../components/DesignControls';
import { Preview } from '../previews/image-border';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import {
  ErrorNote, ImagePicker, OutputView, Pills, PlanNote, SourceLine, FORMAT_LABEL,
  formatNote, renderPlans, toOutputs, useImageSources, useJob,
} from '../../components/ImageGeometryShell';
import { BORDER_PRESETS, SHAPES, borderPx, framePlan, type ShapeId } from '@core/image/geometry/frame';
import { geometryName, outputType } from '@core/image/geometry/plan';
import copy from '../../catalogue/image-border/copy';

/**
 * Add Border & Frame (English only; see src/catalogue).
 *
 * The job people arrive with is "fit the whole photo in a square post", so
 * the shape comes first and defaults to square: the photo is padded, never
 * cropped. A border is the second, optional choice, sized from the long side
 * so "Thin" looks thin on any photo.
 */

type BorderChoice = (typeof BORDER_PRESETS)[number]['id'] | 'custom';
const BORDERS: ReadonlyArray<{ value: BorderChoice; label: string }> = [
  ...BORDER_PRESETS.map((b) => ({ value: b.id as BorderChoice, label: b.label })),
  { value: 'custom', label: 'My own width' },
];
const SHAPE_OPTIONS = SHAPES.map((s) => ({ value: s.id as ShapeId, label: s.label }));

/** A colour with see-through parts would turn black in a JPEG, so it asks for PNG. */
const seeThrough = (c: string) => /transparent|rgba|hsla|\/|^#[0-9a-f]{4}$|^#[0-9a-f]{8}$/i.test(c.trim());

export default function ImageBorder() {
  useSeo('image-border', copy);
  const job = useJob();
  const input = useImageSources({ multiple: false, onChange: job.reset });
  const [shape, setShape] = createSignal<ShapeId>('1:1');
  const [border, setBorder] = createSignal<BorderChoice>('none');
  const [custom, setCustom] = createSignal(40);
  const [colour, setColour] = createSignal('#ffffff');

  const source = () => input.sources()[0] ?? null;
  const type = createMemo(() => outputType(source()?.type ?? '', seeThrough(colour())));
  const px = createMemo(() => {
    const s = source();
    if (!s) return 0;
    const b = border();
    if (b === 'custom') return Math.max(0, Math.min(2000, Math.round(custom() || 0)));
    return borderPx(s.image.width, s.image.height, BORDER_PRESETS.find((p) => p.id === b)!.fraction);
  });
  const plan = createMemo(() => {
    const s = source();
    if (!s) return null;
    return framePlan(s.image.width, s.image.height, {
      border: px(),
      ratio: SHAPES.find((x) => x.id === shape())!.ratio,
      colour: colour(),
    });
  });
  /** Which sides got extra colour beyond the border, to say so in words. */
  const bands = () => {
    const p = plan();
    if (!p) return '';
    const d = p.layers[0]!.dest;
    if (d.x > px()) return 'Bands of colour fill the left and right; the photo is not cropped.';
    if (d.y > px()) return 'Bands of colour fill the top and bottom; the photo is not cropped.';
    return shape() === 'keep' ? 'The photo keeps its shape.' : 'The photo already has this shape, so no bands are needed.';
  };

  const set = <T,>(f: (v: T) => void) => (v: T) => { job.reset(); f(v); };

  function run() {
    const s = source();
    const p = plan();
    if (!s || !p) return;
    void job.run(async (signal) => {
      const r = await renderPlans([s.image], [p], type(), { signal });
      return toOutputs(r, [p], (_, ext) => geometryName(s.name, 'framed', ext));
    });
  }

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="image-border" preview={Preview}>
        {copy.heroNote}
      </ToolHero>

      <div class="mt-8 space-y-6">
        <div>
          <ImagePicker id="border-file" onFiles={(f) => void input.add(f)} />
          <Show when={source()}>{(s) => <SourceLine source={s()} />}</Show>
        </div>

        <Show when={input.error()}>
          <ErrorNote>{input.error()}</ErrorNote>
        </Show>

        <Show when={source() && plan()}>
          <Pills label="Fit the whole photo into" options={SHAPE_OPTIONS} value={shape()} onChange={set(setShape)} />
          <Pills label="Border" options={BORDERS} value={border()} onChange={set(setBorder)} />
          <Show when={border() === 'custom'}>
            <NumberField id="border-width" label="Border width" value={custom()} min={0} step={1} unit="px" onChange={set(setCustom)} />
          </Show>
          <ColorField id="border-colour" label="Colour" value={colour()} onChange={set(setColour)} />

          <div class="mx-auto w-full max-w-sm">
            <div
              class="relative w-full overflow-hidden rounded border border-border"
              style={{ 'aspect-ratio': `${plan()!.width} / ${plan()!.height}`, background: colour() }}
            >
              <img
                src={source()!.url}
                alt={`${source()!.name}, framed preview`}
                class="absolute block"
                style={{
                  left: `${(plan()!.layers[0]!.dest.x / plan()!.width) * 100}%`,
                  top: `${(plan()!.layers[0]!.dest.y / plan()!.height) * 100}%`,
                  width: `${(plan()!.layers[0]!.dest.w / plan()!.width) * 100}%`,
                  height: `${(plan()!.layers[0]!.dest.h / plan()!.height) * 100}%`,
                }}
              />
            </div>
          </div>

          <PlanNote>
            Result: {plan()!.width} × {plan()!.height} pixels, {FORMAT_LABEL[type()]}
            {px() > 0 ? `, with a ${px()} px border` : ''}. {bands()} {formatNote(source()!.type, type()) ?? ''}
          </PlanNote>

          <Button onClick={run} disabled={job.busy()}>
            {job.busy() ? 'Framing…' : 'Make the framed picture'}
          </Button>
        </Show>

        <Show when={job.error()}>
          <ErrorNote>{job.error()}</ErrorNote>
        </Show>

        <Show when={job.outputs().length > 0}>
          <OutputView outputs={job.outputs()} />
        </Show>
      </div>
      <ToolContent route="image-border" copy={copy} />
    </main>
  );
}
