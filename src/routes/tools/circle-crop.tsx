import { createMemo, createSignal, Show } from 'solid-js';
import { Button } from '../../lib/zen';
import ToolHero from '../../components/ToolHero';
import { GhostButton, RangeField } from '../../components/DesignControls';
import { Preview } from '../previews/circle-crop';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import {
  ErrorNote, ImagePicker, OutputView, Pills, PlanNote, SourceLine, FORMAT_LABEL,
  formatNote, renderPlans, toOutputs, useImageSources, useJob,
} from '../../components/ImageGeometryShell';
import { circlePlan, circleSource, clampView, nudgeView, MAX_ZOOM, MIN_ZOOM, type CircleView } from '@core/image/geometry/circle';
import { geometryName, outputType } from '@core/image/geometry/plan';
import copy from '../../catalogue/circle-crop/copy';

/**
 * Circle Crop (English only; see src/catalogue).
 *
 * The circle is placed on the photo itself: drag it, or focus the photo and
 * use the arrow keys, and zoom to frame a face. The view is held as
 * fractions (./circle in core) so the preview can be any size on screen and
 * the cut is still made from the full-resolution original.
 */

type SizeChoice = 'full' | '1024' | '512' | '400' | '256';
const SIZES: ReadonlyArray<{ value: SizeChoice; label: string; px: number | null }> = [
  { value: 'full', label: 'Full size', px: null },
  { value: '1024', label: '1024 px (sharp on any screen)', px: 1024 },
  { value: '512', label: '512 px', px: 512 },
  { value: '400', label: '400 px (a common profile size)', px: 400 },
  { value: '256', label: '256 px (chat and forums)', px: 256 },
];

const START: CircleView = { cx: 0.5, cy: 0.5, zoom: 1 };

export default function CircleCrop() {
  useSeo('circle-crop', copy);
  const job = useJob();
  const [view, setView] = createSignal<CircleView>(START);
  const input = useImageSources({
    multiple: false,
    onChange: () => {
      job.reset();
      setView(START);
    },
  });
  const [size, setSize] = createSignal<SizeChoice>('full');
  const [drag, setDrag] = createSignal<{ x: number; y: number; view: CircleView } | null>(null);
  let surface: HTMLDivElement | undefined;

  const source = () => input.sources()[0] ?? null;
  const type = createMemo(() => outputType(source()?.type ?? '', true));
  const box = createMemo(() => {
    const s = source();
    return s ? circleSource(s.image.width, s.image.height, view()) : null;
  });
  const chosenPx = () => SIZES.find((o) => o.value === size())!.px;
  const outSide = () => chosenPx() ?? box()?.w ?? 0;

  const update = (v: CircleView) => {
    job.reset();
    setView(v);
  };

  function onPointerDown(e: PointerEvent) {
    if (!source()) return;
    e.preventDefault();
    surface!.setPointerCapture(e.pointerId);
    setDrag({ x: e.clientX, y: e.clientY, view: view() });
  }

  function onPointerMove(e: PointerEvent) {
    const d = drag();
    const s = source();
    if (!d || !s) return;
    const rect = surface!.getBoundingClientRect();
    // Screen pixels to source pixels: the preview is the photo scaled to the box.
    const dx = ((e.clientX - d.x) / rect.width) * s.image.width;
    const dy = ((e.clientY - d.y) / rect.height) * s.image.height;
    update(nudgeView(s.image.width, s.image.height, d.view, dx, dy));
  }

  function onKey(e: KeyboardEvent) {
    const s = source();
    if (!s) return;
    const step = Math.max(1, Math.round(Math.min(s.image.width, s.image.height) * (e.shiftKey ? 0.1 : 0.01)));
    const moves: Record<string, [number, number]> = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] };
    const m = moves[e.key];
    if (m) {
      e.preventDefault();
      update(nudgeView(s.image.width, s.image.height, view(), m[0], m[1]));
    } else if (e.key === '+' || e.key === '=') {
      e.preventDefault();
      update(clampView(s.image.width, s.image.height, { ...view(), zoom: view().zoom * 1.1 }));
    } else if (e.key === '-') {
      e.preventDefault();
      update(clampView(s.image.width, s.image.height, { ...view(), zoom: view().zoom / 1.1 }));
    }
  }

  function run() {
    const s = source();
    if (!s) return;
    const plan = circlePlan(s.image.width, s.image.height, view(), chosenPx());
    void job.run(async (signal) => {
      const r = await renderPlans([s.image], [plan], type(), { signal });
      return toOutputs(r, [plan], (_, ext) => geometryName(s.name, 'circle', ext));
    });
  }

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="circle-crop" preview={Preview}>
        {copy.heroNote}
      </ToolHero>

      <div class="mt-8 space-y-6">
        <div>
          <ImagePicker id="circle-file" onFiles={(f) => void input.add(f)} />
          <Show when={source()}>{(s) => <SourceLine source={s()} />}</Show>
        </div>

        <Show when={input.error()}>
          <ErrorNote>{input.error()}</ErrorNote>
        </Show>

        <Show when={source()}>
          {(s) => (
            <>
              <div>
                <p class="mb-2 text-xs text-muted">
                  Drag the circle onto the face. On a keyboard, select the photo and use the arrow keys (Shift moves further) and + or - to zoom.
                </p>
                <div
                  ref={surface}
                  tabIndex={0}
                  role="group"
                  aria-label="Circle position. Arrow keys move the circle; plus and minus zoom."
                  onPointerDown={onPointerDown}
                  onPointerMove={onPointerMove}
                  onPointerUp={() => setDrag(null)}
                  onPointerCancel={() => setDrag(null)}
                  onKeyDown={onKey}
                  class="relative mx-auto w-full max-w-md cursor-move touch-none select-none overflow-hidden rounded border border-border bg-surface outline-offset-2 focus-visible:outline-2 focus-visible:outline-accent"
                >
                  <img src={s().url} alt={s().name} class="pointer-events-none block w-full" draggable={false} />
                  <Show when={box()}>
                    {(b) => (
                      <span
                        /* The spread shadow dims everything outside the circle. */
                        class="pointer-events-none absolute rounded-full border-2 border-accent"
                        style={{
                          left: `${(b().x / s().image.width) * 100}%`,
                          top: `${(b().y / s().image.height) * 100}%`,
                          width: `${(b().w / s().image.width) * 100}%`,
                          height: `${(b().h / s().image.height) * 100}%`,
                          'box-sizing': 'border-box',
                          'box-shadow': '0 0 0 9999px rgba(0,0,0,0.5)',
                        }}
                      />
                    )}
                  </Show>
                </div>
              </div>

              <RangeField
                id="circle-zoom"
                label="Zoom"
                value={Math.round(view().zoom * 10) / 10}
                min={MIN_ZOOM}
                max={MAX_ZOOM}
                step={0.1}
                unit="×"
                onChange={(z) => update(clampView(s().image.width, s().image.height, { ...view(), zoom: z }))}
              />
              <GhostButton onClick={() => update(START)}>Centre and zoom out</GhostButton>

              <Pills label="Size of the round picture" options={SIZES} value={size()} onChange={(v) => { job.reset(); setSize(v); }} />

              <PlanNote>
                Result: {outSide()} × {outSide()} pixels, {FORMAT_LABEL[type()]}, with a transparent outside. The circle covers{' '}
                {box()?.w} × {box()?.w} pixels of the photo.{' '}
                {chosenPx() !== null && chosenPx()! > (box()?.w ?? 0)
                  ? 'That is fewer pixels than the size you chose, so the picture is enlarged and will look softer. Zoom out or pick a smaller size to keep it sharp. '
                  : ''}
                {formatNote(s().type, type()) ?? ''}
              </PlanNote>

              <Button onClick={run} disabled={job.busy()}>
                {job.busy() ? 'Cutting…' : 'Make the round picture'}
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
      <ToolContent route="circle-crop" copy={copy} />
    </main>
  );
}
