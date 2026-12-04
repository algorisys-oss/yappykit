import { createMemo, createSignal, Show } from 'solid-js';
import { Button } from '../../lib/zen';
import ToolHero from '../../components/ToolHero';
import { RangeField } from '../../components/DesignControls';
import { Preview } from '../previews/rounded-corners';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import {
  ErrorNote, ImagePicker, OutputView, Pills, PlanNote, SourceLine, FORMAT_LABEL,
  formatNote, renderPlans, toOutputs, useImageSources, useJob,
} from '../../components/ImageGeometryShell';
import { CORNER_PRESETS, cornerRadius, roundedPlan, type CornerPresetId } from '@core/image/geometry/corners';
import { geometryName, outputType } from '@core/image/geometry/plan';
import copy from '../../catalogue/rounded-corners/copy';

/**
 * Rounded Corners (English only; see src/catalogue).
 *
 * The presets are named for the look, and sized from the picture's short
 * side so "App icon" looks like an app icon on a 64 pixel logo and on a 4000
 * pixel photo alike. The corners are cut to transparency, which JPEG cannot
 * hold, so a JPEG comes back as PNG and the page says so before the button.
 */

type Choice = CornerPresetId | 'custom';
const CHOICES: ReadonlyArray<{ value: Choice; label: string }> = [
  ...CORNER_PRESETS.map((p) => ({ value: p.id as Choice, label: p.label })),
  { value: 'custom', label: 'My own radius' },
];

export default function RoundedCorners() {
  useSeo('rounded-corners', copy);
  const job = useJob();
  const input = useImageSources({ multiple: false, onChange: job.reset });
  const [choice, setChoice] = createSignal<Choice>('app');
  const [custom, setCustom] = createSignal(40);

  const source = () => input.sources()[0] ?? null;
  const type = createMemo(() => outputType(source()?.type ?? '', true));
  const half = () => {
    const s = source();
    return s ? Math.floor(Math.min(s.image.width, s.image.height) / 2) : 0;
  };
  const radius = createMemo(() => {
    const s = source();
    if (!s) return 0;
    const c = choice();
    if (c === 'custom') return Math.max(0, Math.min(half(), Math.round(custom() || 0)));
    return cornerRadius(s.image.width, s.image.height, CORNER_PRESETS.find((p) => p.id === c)!.fraction);
  });

  function run() {
    const s = source();
    if (!s) return;
    const plan = roundedPlan(s.image.width, s.image.height, radius());
    void job.run(async (signal) => {
      const r = await renderPlans([s.image], [plan], type(), { signal });
      return toOutputs(r, [plan], (_, ext) => geometryName(s.name, 'rounded', ext));
    });
  }

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="rounded-corners" preview={Preview}>
        {copy.heroNote}
      </ToolHero>

      <div class="mt-8 space-y-6">
        <div>
          <ImagePicker id="corners-file" onFiles={(f) => void input.add(f)} />
          <Show when={source()}>{(s) => <SourceLine source={s()} />}</Show>
        </div>

        <Show when={input.error()}>
          <ErrorNote>{input.error()}</ErrorNote>
        </Show>

        <Show when={source()}>
          {(s) => (
            <>
              <Pills label="How round?" options={CHOICES} value={choice()} onChange={(v) => { job.reset(); setChoice(v); }} />
              <Show when={choice() === 'custom'}>
                <RangeField
                  id="corners-radius"
                  label="Corner radius"
                  value={custom()}
                  min={0}
                  max={Math.max(1, half())}
                  unit="px"
                  onChange={(v) => { job.reset(); setCustom(v); }}
                />
              </Show>

              <div class="flex h-40 items-center justify-center rounded border border-border bg-surface p-3">
                <img
                  src={s().url}
                  alt={`${s().name}, preview with rounded corners`}
                  class="block max-h-full max-w-full"
                  // Percentages scale with the preview: across is a share of the width, down a share of the height.
                  style={{ 'border-radius': `${(radius() / s().image.width) * 100}% / ${(radius() / s().image.height) * 100}%` }}
                />
              </div>

              <PlanNote>
                Result: {s().image.width} × {s().image.height} pixels, {FORMAT_LABEL[type()]}, corner radius {radius()} px.{' '}
                {formatNote(s().type, type()) ?? 'The corners are transparent.'}
              </PlanNote>
              <Button onClick={run} disabled={job.busy()}>
                {job.busy() ? 'Rounding…' : 'Round the corners'}
              </Button>
            </>
          )}
        </Show>

        <Show when={job.error()}>
          <ErrorNote>{job.error()}</ErrorNote>
        </Show>

        <Show when={job.outputs().length > 0}>
          <OutputView outputs={job.outputs()} transparent />
        </Show>
      </div>
      <ToolContent route="rounded-corners" copy={copy} />
    </main>
  );
}
