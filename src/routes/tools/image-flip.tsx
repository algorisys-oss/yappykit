import { createMemo, createSignal, Show } from 'solid-js';
import { Button } from '../../lib/zen';
import ToolHero from '../../components/ToolHero';
import { Preview } from '../previews/image-flip';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import {
  ErrorNote, ImagePicker, OutputView, Pills, PlanNote, SourceLine, FORMAT_LABEL,
  formatNote, renderPlans, toOutputs, useImageSources, useJob,
} from '../../components/ImageGeometryShell';
import { flipPlan, type FlipAxis } from '@core/image/geometry/flip';
import { geometryName, outputType } from '@core/image/geometry/plan';
import copy from '../../catalogue/image-flip/copy';

/**
 * Image Flipper (English only; see src/catalogue).
 *
 * The choice is named for what people are fixing: a front camera saves the
 * mirror image the screen showed, so "Mirror a selfie" is the common job, and
 * "Flip upside down" the other. The picture keeps its size and format.
 */

const AXES = [
  { value: 'horizontal' as const, label: 'Mirror a selfie (left to right)' },
  { value: 'vertical' as const, label: 'Flip upside down' },
];

export default function ImageFlip() {
  useSeo('image-flip', copy);
  const job = useJob();
  const input = useImageSources({ multiple: false, onChange: job.reset });
  const [axis, setAxis] = createSignal<FlipAxis>('horizontal');

  const source = () => input.sources()[0] ?? null;
  const type = createMemo(() => outputType(source()?.type ?? ''));

  function run() {
    const s = source();
    if (!s) return;
    const plan = flipPlan(s.image.width, s.image.height, axis());
    void job.run(async (signal) => {
      const r = await renderPlans([s.image], [plan], type(), { signal });
      return toOutputs(r, [plan], (_, ext) => geometryName(s.name, 'flipped', ext));
    });
  }

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="image-flip" preview={Preview}>
        {copy.heroNote}
      </ToolHero>

      <div class="mt-8 space-y-6">
        <div>
          <ImagePicker id="flip-file" onFiles={(f) => void input.add(f)} />
          <Show when={source()}>{(s) => <SourceLine source={s()} />}</Show>
        </div>

        <Show when={input.error()}>
          <ErrorNote>{input.error()}</ErrorNote>
        </Show>

        <Show when={source()}>
          {(s) => (
            <>
              <Pills label="What do you want?" options={AXES} value={axis()} onChange={(v) => { job.reset(); setAxis(v); }} />
              <PlanNote>
                Result: {s().image.width} × {s().image.height} pixels, {FORMAT_LABEL[type()]}.{' '}
                {formatNote(s().type, type()) ?? 'Same size and format as the original.'}
              </PlanNote>
              <Button onClick={run} disabled={job.busy()}>
                {job.busy() ? 'Flipping…' : axis() === 'horizontal' ? 'Mirror it' : 'Flip it upside down'}
              </Button>
            </>
          )}
        </Show>

        <Show when={job.error()}>
          <ErrorNote>{job.error()}</ErrorNote>
        </Show>

        <Show when={job.outputs().length > 0}>
          <OutputView outputs={job.outputs()} />
        </Show>
      </div>
      <ToolContent route="image-flip" copy={copy} />
    </main>
  );
}
