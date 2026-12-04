import { createSignal, For, onCleanup, onMount, Show } from 'solid-js';
import { Button } from '../../lib/zen';
import ToolHero from '../../components/ToolHero';
import { Preview } from '../previews/stopwatch';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { createStopwatch, elapsedAt, formatStopwatch, lap, lapRows, start, stop, type Stopwatch } from '@core/timer/stopwatch';
import copy from '../../catalogue/stopwatch/copy';

/** Stopwatch (English only; see src/catalogue). */
export default function Tool() {
  useSeo('stopwatch', copy);
  const [watch, setWatch] = createSignal<Stopwatch>(createStopwatch());
  const [now, setNow] = createSignal(Date.now());
  const [copied, setCopied] = createSignal(false);

  const running = () => watch().startedAt !== null;
  const elapsed = () => elapsedAt(watch(), now());
  // Newest lap first, as on a hand-held stopwatch.
  const rows = () => lapRows(watch()).reverse();

  /** Stamp the action and the display with one clock reading, so a lap and the time shown agree. */
  const act = (step: (s: Stopwatch, at: number) => Stopwatch) => {
    const at = Date.now();
    setNow(at);
    setWatch((s) => step(s, at));
  };

  onMount(() => {
    let frame = 0;
    // A hidden tab gets no frames, and needs none: the time is read from the
    // start instant whenever it is shown, so nothing is lost while away.
    const paint = () => {
      if (running()) setNow(Date.now());
      frame = requestAnimationFrame(paint);
    };
    frame = requestAnimationFrame(paint);
    onCleanup(() => cancelAnimationFrame(frame));
  });

  async function copyLaps() {
    const text = lapRows(watch())
      .map((r) => `Lap ${r.n}\t${formatStopwatch(r.splitMs)}\t${formatStopwatch(r.totalMs)}`)
      .join('\n');
    await navigator.clipboard.writeText(`Lap\tLap time\tTotal\n${text}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="stopwatch" preview={Preview}>
        {copy.heroNote}
      </ToolHero>

      <section class="mt-8 rounded border border-border p-6 text-center" aria-label="Stopwatch">
        <div role="timer" class="font-mono text-5xl font-bold tabular-nums text-fg sm:text-7xl">
          {formatStopwatch(elapsed())}
        </div>
        <div class="mt-5 flex flex-wrap justify-center gap-2">
          <Show when={running()} fallback={<Button onClick={() => act(start)}>{elapsed() > 0 ? 'Resume' : 'Start'}</Button>}>
            <Button onClick={() => act(stop)}>Stop</Button>
          </Show>
          <Button variant="outline" color="neutral" onClick={() => act(lap)} disabled={!running()}>
            Lap
          </Button>
          <Button variant="outline" color="neutral" onClick={() => setWatch(createStopwatch())} disabled={running() || elapsed() === 0}>
            Reset
          </Button>
        </div>
      </section>

      <Show when={rows().length > 0}>
        <div class="mt-6 overflow-x-auto rounded border border-border">
          <table class="w-full border-collapse text-sm">
            <caption class="px-3 py-2 text-left text-base font-bold">Laps</caption>
            <thead>
              <tr class="border-b border-border bg-surface">
                <th scope="col" class="px-3 py-2 text-left font-medium">Lap</th>
                <th scope="col" class="px-3 py-2 text-right font-medium">Lap time</th>
                <th scope="col" class="px-3 py-2 text-right font-medium">Total</th>
              </tr>
            </thead>
            <tbody>
              <For each={rows()}>
                {(r) => (
                  <tr class="border-b border-border last:border-0">
                    <td class="px-3 py-1.5 text-left">
                      Lap {r.n}
                      <Show when={r.mark}>
                        <span class="ml-2 text-xs text-accent">{r.mark}</span>
                      </Show>
                    </td>
                    <td class="px-3 py-1.5 text-right font-mono tabular-nums">{formatStopwatch(r.splitMs)}</td>
                    <td class="px-3 py-1.5 text-right font-mono tabular-nums text-muted">{formatStopwatch(r.totalMs)}</td>
                  </tr>
                )}
              </For>
            </tbody>
          </table>
        </div>
        <div class="mt-3">
          <Button variant="outline" color="neutral" onClick={() => void copyLaps()}>
            {copied() ? 'Copied' : 'Copy laps'}
          </Button>
        </div>
      </Show>
      <ToolContent route="stopwatch" copy={copy} />
    </main>
  );
}
