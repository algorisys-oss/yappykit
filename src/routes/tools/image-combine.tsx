import { createMemo, createSignal, For, Show } from 'solid-js';
import { Button } from '../../lib/zen';
import ToolHero from '../../components/ToolHero';
import { ColorField, NumberField } from '../../components/DesignControls';
import { Preview } from '../previews/image-combine';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import {
  ErrorNote, ImagePicker, OutputView, Pills, PlanNote, FORMAT_LABEL, kb,
  formatNote, renderPlans, toOutputs, useImageSources, useJob,
} from '../../components/ImageGeometryShell';
import { combineLayout, type Direction } from '@core/image/geometry/combine';
import { geometryName, outputType, type CanvasPlan } from '@core/image/geometry/plan';
import copy from '../../catalogue/image-combine/copy';

/**
 * Image Combiner (English only; see src/catalogue).
 *
 * Pictures go in a row matched by height or a column matched by width. They
 * are matched to the smallest so nothing is enlarged, and the page says which
 * picture set the size. The order is the order in the list, which the visitor
 * can change.
 */

const DIRECTIONS: ReadonlyArray<{ value: Direction; label: string }> = [
  { value: 'row', label: 'Side by side (same height)' },
  { value: 'column', label: 'Stacked (same width)' },
];

const MAX_FILES = 20;

const smallLink = 'cursor-pointer rounded border border-border bg-transparent px-2 py-1 text-xs text-fg disabled:cursor-not-allowed disabled:opacity-40';

export default function ImageCombine() {
  useSeo('image-combine', copy);
  const job = useJob();
  const input = useImageSources({ multiple: true, max: MAX_FILES, onChange: job.reset });
  const [direction, setDirection] = createSignal<Direction>('row');
  const [gap, setGap] = createSignal(0);
  const [background, setBackground] = createSignal('#ffffff');

  const sources = () => input.sources();
  const type = createMemo(() => outputType(sources()[0]?.type ?? ''));
  const layout = createMemo(() => {
    const list = sources();
    if (list.length < 2) return null;
    return combineLayout(
      list.map((s) => ({ width: s.image.width, height: s.image.height })),
      { direction: direction(), gap: Math.min(1000, Math.max(0, gap() || 0)) },
    );
  });
  const plan = (): CanvasPlan | null => {
    const l = layout();
    return l ? { width: l.width, height: l.height, background: background(), layers: l.boxes.map((dest, image) => ({ image, dest })) } : null;
  };

  const set = <T,>(f: (v: T) => void) => (v: T) => { job.reset(); f(v); };

  function run() {
    const p = plan();
    const list = sources();
    if (!p) return;
    void job.run(async (signal) => {
      const r = await renderPlans(list.map((s) => s.image), [p], type(), { signal });
      return toOutputs(r, [p], (_, ext) => geometryName(list[0]!.name, 'combined', ext));
    });
  }

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="image-combine" preview={Preview}>
        {copy.heroNote}
      </ToolHero>

      <div class="mt-8 space-y-6">
        <ImagePicker
          id="combine-file"
          multiple
          onFiles={(f) => void input.add(f)}
          hint={`Choose two or more pictures (up to ${MAX_FILES}). You can add more later, and change the order below. Nothing is uploaded.`}
        />

        <Show when={input.error()}>
          <ErrorNote>{input.error()}</ErrorNote>
        </Show>

        <Show when={sources().length > 0}>
          <div>
            <p class="mb-2 text-sm font-medium">Order</p>
            <ol class="m-0 list-none space-y-2 p-0">
              <For each={sources()}>
                {(s, i) => (
                  <li class="flex flex-wrap items-center gap-2 rounded border border-border bg-surface p-2">
                    <img src={s.url} alt="" class="h-10 w-10 shrink-0 rounded object-cover" />
                    <span class="min-w-0 flex-1 break-words text-xs text-fg">
                      {i() + 1}. {s.name || 'Pasted picture'}, {s.image.width} × {s.image.height}, {kb(s.bytes)}
                    </span>
                    <span class="flex gap-1">
                      <button type="button" class={smallLink} disabled={i() === 0} onClick={() => input.move(i(), -1)} aria-label={`Move ${s.name} earlier`}>
                        Earlier
                      </button>
                      <button type="button" class={smallLink} disabled={i() === sources().length - 1} onClick={() => input.move(i(), 1)} aria-label={`Move ${s.name} later`}>
                        Later
                      </button>
                      <button type="button" class={smallLink} onClick={() => input.remove(i())} aria-label={`Remove ${s.name}`}>
                        Remove
                      </button>
                    </span>
                  </li>
                )}
              </For>
            </ol>
          </div>
        </Show>

        <Show when={sources().length === 1}>
          <p class="text-sm text-muted">Add at least one more picture to combine.</p>
        </Show>

        <Show when={layout()}>
          {(l) => (
            <>
              <Pills label="Arrange them" options={DIRECTIONS} value={direction()} onChange={set(setDirection)} />
              <div class="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <NumberField id="combine-gap" label="Gap between pictures" value={gap()} min={0} step={1} unit="px" onChange={set(setGap)} />
                <ColorField id="combine-background" label="Gap colour" value={background()} onChange={set(setBackground)} />
              </div>

              <div class="mx-auto w-full max-w-md">
                <div class="relative w-full overflow-hidden rounded border border-border" style={{ 'aspect-ratio': `${l().width} / ${l().height}`, background: background() }}>
                  <For each={l().boxes}>
                    {(b, i) => (
                      <img
                        src={sources()[i()]!.url}
                        alt=""
                        class="absolute block"
                        style={{
                          left: `${(b.x / l().width) * 100}%`,
                          top: `${(b.y / l().height) * 100}%`,
                          width: `${(b.w / l().width) * 100}%`,
                          height: `${(b.h / l().height) * 100}%`,
                        }}
                      />
                    )}
                  </For>
                </div>
              </div>

              <PlanNote>
                Result: {l().width} × {l().height} pixels, {FORMAT_LABEL[type()]}. Every picture is matched to the{' '}
                {direction() === 'row' ? 'shortest' : 'narrowest'} one, so nothing is enlarged.{' '}
                {l().scale < 1
                  ? `The whole result was too large for a browser to draw, so it is scaled to ${Math.round(l().scale * 100)}%. `
                  : ''}
                {formatNote(sources()[0]!.type, type()) ?? ''}
              </PlanNote>

              <Button onClick={run} disabled={job.busy()}>
                {job.busy() ? 'Combining…' : `Combine ${sources().length} pictures`}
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
      <ToolContent route="image-combine" copy={copy} />
    </main>
  );
}
