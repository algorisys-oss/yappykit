import { createSignal, onCleanup, onMount, Show } from 'solid-js';
import { Button } from '../../lib/zen';
import ToolHero from '../../components/ToolHero';
import ToolContent from '../tool-content';
import { Preview } from '../previews/refresh-rate-test';
import { useSeo } from '../../lib/seo';
import { analyseFrames, type FrameReport } from '@core/device/frames';
import copy from '../../catalogue/refresh-rate-test/copy';

/**
 * Refresh Rate Test (English only; see src/catalogue).
 *
 * Counts the frames the browser draws, from requestAnimationFrame, and names
 * the rate: "144 Hz". A square crossing the track at a steady speed shows the
 * smoothness the number describes. Measuring starts again when the tab comes
 * back into view, because a hidden tab is not drawn.
 */

/** The window the figure is taken over: about four seconds at 60 Hz, one at 240. */
const WINDOW = 240;
/** The square's speed across the track, in track widths per second. */
const SPEED = 0.5;

export default function Tool() {
  useSeo('refresh-rate-test', copy);
  const [report, setReport] = createSignal<FrameReport | null>(null);
  const [pos, setPos] = createSignal(0);
  let times: number[] = [];
  let frame = 0;
  let lastUpdate = 0;

  const tick = (t: number) => {
    times.push(t);
    if (times.length > WINDOW) times = times.slice(-WINDOW);
    setPos(((t / 1000) * SPEED) % 1);
    // The figure updates four times a second: every frame would be unreadable.
    if (t - lastUpdate > 250) {
      lastUpdate = t;
      setReport(analyseFrames(times));
    }
    frame = requestAnimationFrame(tick);
  };

  const restart = () => {
    times = [];
    setReport(null);
  };
  const onVisible = () => {
    if (document.visibilityState === 'visible') restart();
  };

  onMount(() => {
    frame = requestAnimationFrame(tick);
    document.addEventListener('visibilitychange', onVisible);
  });
  onCleanup(() => {
    cancelAnimationFrame(frame);
    document.removeEventListener('visibilitychange', onVisible);
  });

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="refresh-rate-test" preview={Preview}>
        {copy.heroNote}
      </ToolHero>
      <div class="mt-8 space-y-6">
        <div class="rounded border border-border bg-surface p-6 text-center" role="status" aria-live="polite">
          <Show when={report()} fallback={<p class="m-0 text-lg text-muted">Measuring…</p>}>
            {(r) => (
              <>
                <p class="m-0 font-mono text-5xl font-bold text-fg">{r().nominalHz ?? r().measuredHz} Hz</p>
                <p class="m-0 mt-2 text-sm text-muted">
                  Measured {r().measuredHz} Hz, one frame every {r().frameMs} ms
                  {r().nominalHz === null ? ', which is not one of the usual display rates' : ''}.
                </p>
              </>
            )}
          </Show>
        </div>

        <div class="relative h-10 overflow-hidden rounded border border-border bg-bg" aria-hidden="true">
          <div class="absolute top-1 h-8 w-8 rounded bg-accent" style={{ left: `calc(${pos() * 100}% - ${pos() * 2}rem)` }} />
        </div>

        <Show when={report()}>
          {(r) => (
            <dl class="m-0 grid grid-cols-3 gap-3 text-center text-sm">
              <div class="rounded border border-border p-3">
                <dt class="text-muted">Frame time</dt>
                <dd class="m-0 font-mono text-fg">{r().frameMs} ms</dd>
              </div>
              <div class="rounded border border-border p-3">
                <dt class="text-muted">Jitter</dt>
                <dd class="m-0 font-mono text-fg">±{r().jitterMs} ms</dd>
              </div>
              <div class="rounded border border-border p-3">
                <dt class="text-muted">Late frames</dt>
                <dd class="m-0 font-mono text-fg">
                  {r().dropped} of {r().frames}
                </dd>
              </div>
            </dl>
          )}
        </Show>

        <div class="space-y-2">
          <Button onClick={restart}>Measure again</Button>
          <p class="m-0 text-xs text-muted">
            Moved this window to another screen? Measure again: each display can run at its own rate. Battery saver and some browser settings cap pages at 60 Hz.
          </p>
        </div>
      </div>
      <ToolContent route="refresh-rate-test" copy={copy} />
    </main>
  );
}
