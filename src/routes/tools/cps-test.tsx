import { createSignal, onCleanup, Show } from 'solid-js';
import ToolHero from '../../components/ToolHero';
import ToolContent from '../tool-content';
import { Pills } from '../../components/ImageGeometryShell';
import { Preview } from '../previews/cps-test';
import { useSeo } from '../../lib/seo';
import { clickStats, type ClickStats } from '@core/device/clicks';
import copy from '../../catalogue/cps-test/copy';

/**
 * Click Speed Test (English only; see src/catalogue).
 *
 * The first click starts the clock, so reaction time is not counted against
 * the score. Presses are counted on pointerdown with their own timestamps,
 * which is also what exposes a mouse that double-registers: a gap of a few
 * milliseconds is no human finger.
 */

const DURATIONS = [
  { value: '5', label: '5 seconds' },
  { value: '10', label: '10 seconds' },
  { value: '30', label: '30 seconds' },
] as const;
type Duration = (typeof DURATIONS)[number]['value'];

/** Faster than this between two clicks is a switch bouncing, not a finger. */
const BOUNCE_MS = 20;

export default function Tool() {
  useSeo('cps-test', copy);
  const [duration, setDuration] = createSignal<Duration>('10');
  const [running, setRunning] = createSignal(false);
  const [clicks, setClicks] = createSignal<number[]>([]);
  const [left, setLeft] = createSignal(0);
  const [result, setResult] = createSignal<ClickStats | null>(null);
  let startedAt = 0;
  let timer = 0;
  let cooldownUntil = 0;
  onCleanup(() => clearInterval(timer));

  const ms = () => Number(duration()) * 1000;

  const finish = () => {
    clearInterval(timer);
    setRunning(false);
    setResult(clickStats(clicks().map((t) => t - startedAt), ms()));
    // A short pause so the last frantic click does not start a new run.
    cooldownUntil = performance.now() + 800;
  };

  const press = (stamp: number) => {
    if (performance.now() < cooldownUntil) return;
    if (!running()) {
      setResult(null);
      setClicks([stamp]);
      startedAt = stamp;
      setRunning(true);
      setLeft(ms());
      clearInterval(timer);
      timer = window.setInterval(() => {
        const remaining = ms() - (performance.now() - startedAt);
        setLeft(Math.max(0, remaining));
        if (remaining <= 0) finish();
      }, 50);
      return;
    }
    if (stamp - startedAt <= ms()) setClicks((c) => [...c, stamp]);
  };

  // Shown only after the first second: a rate over a few hundred milliseconds swings wildly.
  const live = () => clicks().length / Math.max(0.001, (ms() - left()) / 1000);

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="cps-test" preview={Preview}>
        {copy.heroNote}
      </ToolHero>
      <div class="mt-8 space-y-6">
        <Pills
          label="Length"
          options={DURATIONS}
          value={duration()}
          onChange={(d) => {
            if (running()) return;
            setDuration(d);
            setResult(null);
            setClicks([]);
          }}
        />
        <button
          type="button"
          onPointerDown={(e) => {
            e.preventDefault();
            press(e.timeStamp);
          }}
          onContextMenu={(e) => e.preventDefault()}
          class={`flex min-h-64 w-full cursor-pointer select-none font-[inherit] flex-col items-center justify-center rounded-lg border p-6 text-center ${running() ? 'border-accent bg-accent-soft' : 'border-border bg-surface'}`}
          style={{ 'touch-action': 'manipulation' }}
        >
          <span class="font-mono text-5xl font-bold text-fg">{clicks().length}</span>
          <span class="mt-2 text-sm text-muted">
            {running() ? `${(left() / 1000).toFixed(1)} s left${ms() - left() >= 1000 ? ` · ${live().toFixed(1)} clicks per second` : ''}` : result() ? 'Click to go again' : 'Click here to start. The clock starts on your first click.'}
          </span>
        </button>

        <Show when={result()}>
          {(r) => (
            <div class="space-y-2" role="status">
              <p class="m-0 text-2xl font-bold text-fg">{r().cps} clicks per second</p>
              <p class="m-0 text-sm text-muted">
                {r().clicks} clicks in {duration()} seconds.
                {r().fastestGap !== null ? ` Fastest gap between two clicks: ${r().fastestGap} ms.` : ''}
              </p>
              <Show when={r().fastestGap !== null && r().fastestGap! < BOUNCE_MS}>
                <p class="m-0 rounded border border-warning bg-warning-soft p-3 text-sm text-fg">
                  Two clicks came {r().fastestGap} ms apart, faster than a finger can press. Your mouse button may be double-clicking on its own; the Mouse Test can check it.
                </p>
              </Show>
            </div>
          )}
        </Show>
      </div>
      <ToolContent route="cps-test" copy={copy} />
    </main>
  );
}
