import { createMemo, createSignal, For, onCleanup, onMount, Show } from 'solid-js';
import { Button } from '../../lib/zen';
import ToolHero from '../../components/ToolHero';
import { CalcField } from '../../components/CalcTool';
import { Preview } from '../previews/timer';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { parseDurationMs } from '@core/dates/duration';
import {
  adjust,
  createCountdown,
  formatRemaining,
  MAX_DURATION_MS,
  MIN_DURATION_MS,
  pause,
  remainingAt,
  reset,
  resume,
  setDuration,
  start,
  tick,
  type Countdown,
} from '@core/timer/countdown';
import { createBell } from '@core/timer/bell';
import copy from '../../catalogue/timer/copy';

const PRESETS = [
  ['1 min', '1:00'],
  ['3 min', '3:00'],
  ['5 min', '5:00'],
  ['10 min', '10:00'],
  ['15 min', '15:00'],
  ['30 min', '30:00'],
  ['1 hour', '1h'],
] as const;

/** Strikes in one alarm, and the gap between them: about six seconds of ringing, like a kitchen timer. */
const STRIKES = 5;
const STRIKE_GAP_MS = 1500;
const VOLUME = 0.8;

/** Reads the time field. Throws a message for the visitor. */
function readDuration(text: string): number {
  const ms = parseDurationMs(text, { twoPart: 'ms', bare: 'm' });
  if (ms < MIN_DURATION_MS) throw new Error('Set at least 1 second.');
  if (ms > MAX_DURATION_MS) throw new Error('The timer runs for up to 24 hours. For longer, use the Countdown to a date.');
  return ms;
}

/** Timer (English only; see src/catalogue). */
export default function Tool() {
  useSeo('timer', copy);
  const [text, setText] = createSignal('5:00');
  const [countdown, setCountdown] = createSignal<Countdown>(createCountdown(5 * 60_000));
  const [now, setNow] = createSignal(Date.now());
  const [sound, setSound] = createSignal(true);
  const [audioBlocked, setAudioBlocked] = createSignal(false);
  const bell = createBell();

  const parsed = createMemo((): number | Error => {
    try {
      return readDuration(text());
    } catch (err) {
      return err as Error;
    }
  });
  const phase = () => countdown().phase;
  const remaining = () => remainingAt(countdown(), now());

  /** One clock reading for both the countdown and the display, so the first frame never reads a second long. */
  const advance = (step: (c: Countdown, at: number) => Countdown) => {
    const at = Date.now();
    setNow(at);
    setCountdown((c) => step(c, at));
  };

  /**
   * Book the whole alarm ahead on the audio clock when the timer starts. The
   * audio clock is not throttled with a hidden tab, so the bell rings on time
   * even when the page itself only wakes once a minute. Only the visitor's own
   * actions reschedule it; the tick that notices zero must not cancel a bell
   * that is already ringing.
   */
  function schedule() {
    bell.cancel();
    const c = countdown();
    if (c.phase !== 'running' || !sound()) return;
    const left = remainingAt(c, Date.now());
    for (let i = 0; i < STRIKES; i++) bell.ringIn(left + i * STRIKE_GAP_MS, VOLUME);
  }

  /** The browser only lets a page make sound after a click, so this runs inside one. */
  async function unlock() {
    if (!sound()) return;
    setAudioBlocked(!(await bell.unlock()));
  }

  async function onStart() {
    await unlock();
    // Idle already holds the typed length (onText keeps it in step), and an
    // elapsed countdown restarts at its full length, so start covers both.
    advance(phase() === 'paused' ? resume : start);
    schedule();
  }

  function onPause() {
    advance(pause);
    bell.cancel();
  }

  function onReset() {
    bell.cancel();
    const ms = parsed();
    setCountdown((c) => (ms instanceof Error ? reset(c) : setDuration(reset(c), ms)));
  }

  async function onAddMinute() {
    if (phase() === 'elapsed') await unlock();
    advance((c, at) => adjust(c, 60_000, at));
    schedule();
  }

  function onText(value: string) {
    setText(value);
    const ms = parsed();
    if (!(ms instanceof Error) && phase() !== 'running' && phase() !== 'paused') setCountdown((c) => setDuration(c, ms));
  }

  async function onTestSound() {
    if (await bell.unlock()) {
      setAudioBlocked(false);
      bell.ringNow(VOLUME);
    } else setAudioBlocked(true);
  }

  onMount(() => {
    const original = document.title;
    let shown = original;
    // Remaining time is always endsAt minus the clock, so a slow wake in a
    // background tab is late to repaint, never wrong.
    const id = setInterval(() => {
      advance(tick);
      const p = phase();
      const title = p === 'elapsed' ? 'Time is up' : p === 'idle' ? original : `${formatRemaining(remaining())} Timer`;
      if (title !== shown) document.title = shown = title;
    }, 200);
    onCleanup(() => {
      clearInterval(id);
      bell.close();
      document.title = original;
    });
  });

  const running = () => phase() === 'running';
  const elapsed = () => phase() === 'elapsed';

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="timer" preview={Preview}>
        {copy.heroNote}
      </ToolHero>

      <div class="mt-8 space-y-6">
        <div class="space-y-4 rounded border border-border bg-surface p-4">
          <CalcField
            id="timer-time"
            label="Time"
            value={text()}
            onInput={onText}
            placeholder="5:00"
            hint="Like 5, 2:30 (minutes and seconds) or 1h 15m. A bare number is minutes."
          />
          <div class="flex flex-wrap gap-2" role="group" aria-label="Quick times">
            <For each={PRESETS}>
              {([label, value]) => (
                <button
                  type="button"
                  onClick={() => onText(value)}
                  disabled={running()}
                  class="inline-flex min-h-11 items-center rounded border border-border bg-bg px-3 text-sm text-fg transition hover:border-accent disabled:opacity-50"
                >
                  {label}
                </button>
              )}
            </For>
          </div>
          <label class="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={sound()} onChange={(e) => setSound(e.currentTarget.checked)} />
            Ring a bell at the end
          </label>
        </div>

        <Show when={parsed() instanceof Error && !running()}>
          <p class="rounded border border-danger bg-danger-soft p-3 text-sm text-fg" role="alert">
            {(parsed() as Error).message}
          </p>
        </Show>

        <section class="rounded border border-border p-6 text-center" aria-label="Timer">
          <div role="timer" class="font-mono text-6xl font-bold tabular-nums text-fg sm:text-7xl">
            {formatRemaining(remaining())}
          </div>
          <p class="mt-2 min-h-6 text-base font-bold text-accent" aria-live="assertive">
            {elapsed() ? 'Time is up' : ''}
          </p>
          <div class="mt-4 flex flex-wrap justify-center gap-2">
            <Show
              when={running()}
              fallback={
                <Button onClick={() => void onStart()} disabled={phase() !== 'paused' && parsed() instanceof Error}>
                  {phase() === 'paused' ? 'Resume' : elapsed() ? 'Start again' : 'Start'}
                </Button>
              }
            >
              <Button onClick={onPause}>Pause</Button>
            </Show>
            <Button variant="outline" color="neutral" onClick={() => void onAddMinute()}>
              +1 minute
            </Button>
            <Button variant="outline" color="neutral" onClick={onReset} disabled={phase() === 'idle'}>
              Reset
            </Button>
            <Show when={elapsed()}>
              <Button variant="outline" color="neutral" onClick={() => bell.cancel()}>
                Stop the bell
              </Button>
            </Show>
          </div>
          <Show when={audioBlocked()}>
            <p class="mt-3 text-sm text-muted">
              This browser did not allow sound, so the timer will end silently. The page and its tab title still show when time is up.
            </p>
          </Show>
          <button type="button" onClick={() => void onTestSound()} class="mt-3 text-sm text-muted underline hover:text-fg">
            Test the bell
          </button>
        </section>
      </div>
      <ToolContent route="timer" copy={copy} />
    </main>
  );
}
