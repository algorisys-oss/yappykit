import { createSignal, For, onCleanup, Show } from 'solid-js';
import ToolHero from '../../components/ToolHero';
import ToolContent from '../tool-content';
import { Preview } from '../previews/reaction-time-test';
import { useSeo } from '../../lib/seo';
import { nextDelay, reactionStats, MIN_HUMAN_MS } from '@core/device/reaction';
import copy from '../../catalogue/reaction-time-test/copy';

/**
 * Reaction Time Test (English only; see src/catalogue).
 *
 * Click when the panel turns green. The clock starts at the frame the green
 * is drawn, not when the code asked for it, and stops at the press's own
 * timestamp, so the page's own delays are kept out. Five rounds make a set.
 */

const ROUNDS = 5;

type Phase = 'idle' | 'waiting' | 'go' | 'early' | 'result' | 'done';

export default function Tool() {
  useSeo('reaction-time-test', copy);
  const [phase, setPhase] = createSignal<Phase>('idle');
  const [times, setTimes] = createSignal<number[]>([]);
  const [last, setLast] = createSignal<number | null>(null);
  let timer = 0;
  let shownAt = 0;
  onCleanup(() => clearTimeout(timer));

  const arm = () => {
    setPhase('waiting');
    clearTimeout(timer);
    timer = window.setTimeout(() => {
      setPhase('go');
      // The clock starts when the green frame is presented, the closest a page can get to "on screen".
      requestAnimationFrame((t) => {
        shownAt = t;
      });
    }, nextDelay());
  };

  const press = (stamp: number) => {
    const p = phase();
    if (p === 'idle' || p === 'early' || p === 'result') {
      if (p === 'idle') setTimes([]);
      arm();
    } else if (p === 'done') {
      setTimes([]);
      arm();
    } else if (p === 'waiting') {
      clearTimeout(timer);
      setPhase('early');
    } else if (p === 'go') {
      const ms = shownAt ? stamp - shownAt : 0;
      if (ms < MIN_HUMAN_MS) {
        setPhase('early');
        return;
      }
      setLast(Math.round(ms));
      const next = [...times(), ms];
      setTimes(next);
      setPhase(next.length >= ROUNDS ? 'done' : 'result');
    }
  };

  const stats = () => reactionStats(times());
  const tone = () => (phase() === 'waiting' ? 'bg-danger text-danger-fg' : phase() === 'go' ? 'bg-success text-success-fg' : phase() === 'early' ? 'bg-warning text-warning-fg' : 'bg-surface text-fg');

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="reaction-time-test" preview={Preview}>
        {copy.heroNote}
      </ToolHero>
      <div class="mt-8 space-y-6">
        <button
          type="button"
          onPointerDown={(e) => {
            e.preventDefault();
            press(e.timeStamp);
          }}
          onKeyDown={(e) => {
            if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) {
              e.preventDefault();
              press(e.timeStamp);
            }
          }}
          class={`flex min-h-64 w-full cursor-pointer select-none font-[inherit] flex-col items-center justify-center rounded-lg border border-border p-6 text-center ${tone()}`}
          style={{ 'touch-action': 'manipulation' }}
        >
          <span class="text-3xl font-bold">
            {phase() === 'idle' && 'Click to start'}
            {phase() === 'waiting' && 'Wait for green…'}
            {phase() === 'go' && 'Click!'}
            {phase() === 'early' && 'Too soon'}
            {phase() === 'result' && `${last()} ms`}
            {phase() === 'done' && `Median ${stats()?.median} ms`}
          </span>
          <span class="mt-3 text-sm">
            {phase() === 'idle' && `Click or press Space when the panel turns green. ${ROUNDS} rounds.`}
            {phase() === 'waiting' && 'Not yet.'}
            {phase() === 'early' && 'That was before the green. Click to try this round again.'}
            {phase() === 'result' && `Round ${times().length} of ${ROUNDS}. Click for the next.`}
            {phase() === 'done' && 'Click to start a new set.'}
          </span>
        </button>

        <p class="sr-only" role="status">
          {phase() === 'go' ? 'Green. Click now.' : phase() === 'early' ? 'Too soon.' : phase() === 'result' ? `${last()} milliseconds.` : phase() === 'done' ? `Median ${stats()?.median} milliseconds.` : ''}
        </p>

        <Show when={stats()}>
          {(s) => (
            <div class="space-y-3">
              <dl class="m-0 grid grid-cols-3 gap-3 text-center text-sm">
                <div class="rounded border border-border p-3">
                  <dt class="text-muted">Median</dt>
                  <dd class="m-0 font-mono text-lg text-fg">{s().median} ms</dd>
                </div>
                <div class="rounded border border-border p-3">
                  <dt class="text-muted">Best</dt>
                  <dd class="m-0 font-mono text-lg text-fg">{s().best} ms</dd>
                </div>
                <div class="rounded border border-border p-3">
                  <dt class="text-muted">Average</dt>
                  <dd class="m-0 font-mono text-lg text-fg">{s().average} ms</dd>
                </div>
              </dl>
              <p class="m-0 text-xs text-muted">
                Rounds: <For each={times()}>{(t, i) => <>{i() > 0 ? ', ' : ''}{Math.round(t)} ms</>}</For>. These include your screen’s and mouse’s own delay, so compare results on the same setup.
              </p>
            </div>
          )}
        </Show>
      </div>
      <ToolContent route="reaction-time-test" copy={copy} />
    </main>
  );
}
