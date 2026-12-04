import { createMemo, createSignal, For, Show } from 'solid-js';
import { Button } from '../../lib/zen';
import ToolHero from '../../components/ToolHero';
import { NumberField } from '../../components/DesignControls';
import { Preview } from '../previews/image-split';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import {
  ErrorNote, ImagePicker, OutputView, Pills, PlanNote, SourceLine, FORMAT_LABEL,
  formatNote, renderPlans, toOutputs, useImageSources, useJob,
} from '../../components/ImageGeometryShell';
import { MAX_TILES_PER_SIDE, SPLIT_PRESETS, splitPlans, tileName } from '@core/image/geometry/split';
import { outputType } from '@core/image/geometry/plan';
import copy from '../../catalogue/image-split/copy';

/**
 * Image Splitter (English only; see src/catalogue).
 *
 * The grid is named for what it is for (a carousel panorama, a 3 by 3
 * profile grid), and the tile sizes are stated before the button, because
 * a width that does not divide evenly gives tiles a pixel apart. Several
 * tiles come as one ZIP, written by the ZIP creator's worker, with a link for
 * each tile as well.
 */

type Choice = (typeof SPLIT_PRESETS)[number]['id'] | 'custom';
const CHOICES: ReadonlyArray<{ value: Choice; label: string }> = [
  ...SPLIT_PRESETS.map((p) => ({ value: p.id as Choice, label: p.label })),
  { value: 'custom', label: 'My own grid' },
];

const whole = (n: number) => Math.min(MAX_TILES_PER_SIDE, Math.max(1, Math.round(Number.isFinite(n) ? n : 1)));

export default function ImageSplit() {
  useSeo('image-split', copy);
  const job = useJob();
  const input = useImageSources({ multiple: false, onChange: job.reset });
  const [choice, setChoice] = createSignal<Choice>('3x1');
  const [cols, setCols] = createSignal(4);
  const [rows, setRows] = createSignal(1);

  const source = () => input.sources()[0] ?? null;
  const type = createMemo(() => outputType(source()?.type ?? ''));
  const grid = () => {
    const c = choice();
    if (c === 'custom') return { cols: whole(cols()), rows: whole(rows()) };
    const p = SPLIT_PRESETS.find((x) => x.id === c)!;
    return { cols: p.cols, rows: p.rows };
  };
  const plans = createMemo(() => {
    const s = source();
    if (!s) return { plans: [], error: '' };
    try {
      return { plans: splitPlans(s.image.width, s.image.height, grid().cols, grid().rows), error: '' };
    } catch (err) {
      return { plans: [], error: err instanceof Error ? err.message : 'That grid does not fit this picture.' };
    }
  });
  /** "21 × 48 or 22 × 48": every distinct tile size, so an uneven split is visible. */
  const sizes = () => [...new Set(plans().plans.map((p) => `${p.width} × ${p.height}`))];

  const set = <T,>(f: (v: T) => void) => (v: T) => { job.reset(); f(v); };

  function run() {
    const s = source();
    const list = plans().plans;
    if (!s || list.length === 0) return;
    const stem = s.name.replace(/\.[^.]+$/, '') || 'image';
    void job.run(async (signal) => {
      const r = await renderPlans([s.image], list, type(), { signal });
      return toOutputs(r, list, (i, ext) => tileName(s.name, i, list.length, ext));
    }, `${stem}-split.zip`);
  }

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="image-split" preview={Preview}>
        {copy.heroNote}
      </ToolHero>

      <div class="mt-8 space-y-6">
        <div>
          <ImagePicker id="split-file" onFiles={(f) => void input.add(f)} />
          <Show when={source()}>{(s) => <SourceLine source={s()} />}</Show>
        </div>

        <Show when={input.error()}>
          <ErrorNote>{input.error()}</ErrorNote>
        </Show>

        <Show when={source()}>
          {(s) => (
            <>
              <Pills label="Cut it into" options={CHOICES} value={choice()} onChange={set(setChoice)} />
              <Show when={choice() === 'custom'}>
                <div class="grid grid-cols-2 gap-3">
                  <NumberField id="split-cols" label="Columns" value={cols()} min={1} step={1} hint={`1 to ${MAX_TILES_PER_SIDE}`} onChange={set(setCols)} />
                  <NumberField id="split-rows" label="Rows" value={rows()} min={1} step={1} hint={`1 to ${MAX_TILES_PER_SIDE}`} onChange={set(setRows)} />
                </div>
              </Show>

              <div class="relative mx-auto w-full max-w-md overflow-hidden rounded border border-border bg-surface">
                <img src={s().url} alt={`${s().name}, with the cut lines shown`} class="block w-full" />
                <For each={plans().plans}>
                  {(p, i) => (
                    <span
                      class="pointer-events-none absolute flex items-center justify-center border border-dashed border-accent text-xs font-bold text-fg"
                      style={{
                        left: `${(p.layers[0]!.src!.x / s().image.width) * 100}%`,
                        top: `${(p.layers[0]!.src!.y / s().image.height) * 100}%`,
                        width: `${(p.width / s().image.width) * 100}%`,
                        height: `${(p.height / s().image.height) * 100}%`,
                        'box-sizing': 'border-box',
                      }}
                    >
                      <span class="rounded bg-surface px-1">{i() + 1}</span>
                    </span>
                  )}
                </For>
              </div>

              <Show when={plans().error}>
                <ErrorNote>{plans().error}</ErrorNote>
              </Show>
              <Show when={plans().plans.length > 0}>
                <PlanNote>
                  Result: {plans().plans.length} tiles of {sizes().join(' or ')} pixels, {FORMAT_LABEL[type()]}, numbered in reading
                  order from the top left. {sizes().length > 1 ? 'The picture does not divide evenly, so some tiles are a pixel larger. ' : ''}
                  {formatNote(s().type, type()) ?? ''}
                </PlanNote>
                <Button onClick={run} disabled={job.busy()}>
                  {job.busy() ? 'Cutting…' : `Cut into ${plans().plans.length} tiles`}
                </Button>
              </Show>
            </>
          )}
        </Show>

        <Show when={job.error()}>
          <ErrorNote>{job.error()}</ErrorNote>
        </Show>

        <Show when={job.outputs().length > 0}>
          <OutputView outputs={job.outputs()} zip={job.zip()} />
        </Show>
      </div>
      <ToolContent route="image-split" copy={copy} />
    </main>
  );
}
