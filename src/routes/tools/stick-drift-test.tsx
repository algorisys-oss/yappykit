import { createMemo, createSignal, onCleanup, Show } from 'solid-js';
import { Button } from '../../lib/zen';
import ToolHero from '../../components/ToolHero';
import ToolContent from '../tool-content';
import { Gate } from '../../components/GenerateTool';
import StickView from '../../components/StickView';
import { Preview } from '../previews/stick-drift-test';
import { useSeo } from '../../lib/seo';
import { useGamepads } from '../../lib/gamepad';
import { analyseDrift, DRIFT_LIMITS, MIN_SAMPLES, type DriftReport } from '@core/device/drift';
import copy from '../../catalogue/stick-drift-test/copy';

/**
 * Stick Drift Test (English only; see src/catalogue).
 *
 * Let go of the sticks, press Measure, and three seconds of resting positions
 * become a verdict per stick, placed against the deadzones games use. The
 * rings on the live view are those two limits.
 */

/** How long the sticks are watched, stretched up to GIVE_UP_MS on a machine too busy to read them often enough. */
const SAMPLE_MS = 3000;
const GIVE_UP_MS = 10_000;

const VERDICT: Record<DriftReport['verdict'], string> = {
  fine: 'No drift. It rests at the centre.',
  mild: 'Slight drift. Most games ignore this much with their default deadzone, but a game with a small deadzone may creep.',
  drift: 'Drift. This stick rests far enough off centre to move things on its own in most games.',
};

export default function Tool() {
  useSeo('stick-drift-test', copy);
  const pads = useGamepads();
  const pad = createMemo(() => pads()[0] ?? null);
  const [measuring, setMeasuring] = createSignal(false);
  const [left, setLeft] = createSignal<DriftReport | null>(null);
  const [right, setRight] = createSignal<DriftReport | null>(null);
  const [note, setNote] = createSignal('');
  let timer = 0;
  onCleanup(() => clearInterval(timer));

  function measure() {
    const start = pad();
    if (!start) return;
    setLeft(null);
    setRight(null);
    setNote('');
    setMeasuring(true);
    const l: { x: number; y: number }[] = [];
    const r: { x: number; y: number }[] = [];
    const began = performance.now();
    clearInterval(timer);
    // A timer rather than the frame loop, so the sample count does not depend on the display's refresh rate.
    timer = window.setInterval(() => {
      const p = pad();
      if (!p) return;
      l.push({ x: p.axes[0] ?? 0, y: p.axes[1] ?? 0 });
      if (p.axes.length >= 4) r.push({ x: p.axes[2] ?? 0, y: p.axes[3] ?? 0 });
      const elapsed = performance.now() - began;
      if ((elapsed >= SAMPLE_MS && l.length >= MIN_SAMPLES) || elapsed >= GIVE_UP_MS) {
        clearInterval(timer);
        setMeasuring(false);
        setLeft(analyseDrift(l));
        setRight(analyseDrift(r));
        if (l.length < MIN_SAMPLES) setNote(`Only ${l.length} readings came in, too few to judge. Keep this tab in front, press a button on the controller and measure again.`);
      }
    }, 1000 / 60);
  }

  const Report = (props: { name: string; r: DriftReport | null }) => (
    <Show when={props.r}>
      {(r) => (
        <div class={`rounded border p-3 text-sm ${r().verdict === 'drift' ? 'border-danger bg-danger-soft' : r().verdict === 'mild' ? 'border-warning bg-warning-soft' : 'border-success bg-success-soft'}`}>
          <p class="m-0 font-medium text-fg">{props.name}</p>
          <p class="m-0 mt-1 text-fg">{VERDICT[r().verdict]}</p>
          <p class="m-0 mt-1 font-mono text-xs text-muted">
            Rests at x {r().rest.x.toFixed(3)}, y {r().rest.y.toFixed(3)}; furthest from centre {Math.round(r().max * 100)}% of the stick’s travel.
          </p>
        </div>
      )}
    </Show>
  );

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="stick-drift-test" preview={Preview}>
        {copy.heroNote}
      </ToolHero>
      <Gate tool="stick-drift-test">
        <div class="mt-8 space-y-6">
          <Show
            when={pad()}
            fallback={
              <p class="rounded border border-border bg-surface p-4 text-sm text-fg" role="status">
                Connect the controller by USB or Bluetooth, then press any button on it. Browsers only show a controller to a page after it has been pressed.
              </p>
            }
          >
            {(p) => (
              <>
                <p class="m-0 break-words text-sm text-muted">{p().id}</p>
                <div class="flex flex-wrap justify-center gap-6">
                  <StickView label="Left" x={p().axes[0] ?? 0} y={p().axes[1] ?? 0} rings={[DRIFT_LIMITS.fine, DRIFT_LIMITS.mild]} size={160} />
                  <Show when={p().axes.length >= 4}>
                    <StickView label="Right" x={p().axes[2] ?? 0} y={p().axes[3] ?? 0} rings={[DRIFT_LIMITS.fine, DRIFT_LIMITS.mild]} size={160} />
                  </Show>
                </div>
                <p class="m-0 text-xs text-muted">
                  The inner ring is 5% of the stick’s travel, the outer 15%. A stick at rest should sit inside the inner ring.
                </p>
                <div class="space-y-2">
                  <Button onClick={measure} disabled={measuring()}>
                    {measuring() ? 'Measuring… hands off' : 'Let go of both sticks, then measure'}
                  </Button>
                  <Show when={note()}>
                    <p class="m-0 text-sm text-fg" role="status">{note()}</p>
                  </Show>
                </div>
                <div class="space-y-3" role="status">
                  <Report name="Left stick" r={left()} />
                  <Report name="Right stick" r={right()} />
                </div>
              </>
            )}
          </Show>
        </div>
      </Gate>
      <ToolContent route="stick-drift-test" copy={copy} />
    </main>
  );
}
