import { createMemo, createSignal, onCleanup, onMount, Show } from 'solid-js';
import { Button } from '../../lib/zen';
import ToolHero from '../../components/ToolHero';
import { CalcField } from '../../components/CalcTool';
import { Preview } from '../previews/pomodoro-timer';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { parseNumber } from '@core/calc/number';
import { parseDurationMs } from '@core/dates/duration';
import { formatRemaining, MAX_DURATION_MS, MIN_DURATION_MS, pause, remainingAt, resume, start } from '@core/timer/countdown';
import { catchUp, createPomodoro, roundInCycle, skip, upcomingEnds, withPlan, type Pomodoro, type PomodoroPlan, type RoundKind } from '@core/timer/pomodoro';
import { createBell } from '@core/timer/bell';
import copy from '../../catalogue/pomodoro-timer/copy';

const NAMES: Record<RoundKind, string> = { focus: 'Focus', short: 'Short break', long: 'Long break' };
const VOLUME = 0.8;
/** How far ahead bells are booked. Far enough to cover a hidden tab for a whole working session. */
const HORIZON_MS = 4 * 60 * 60 * 1000;
/** And at most this many, so a plan of 2-second rounds cannot book thousands of strikes. */
const MAX_BOOKED = 40;

function readLength(text: string, label: string): number {
  let ms: number;
  try {
    ms = parseDurationMs(text, { twoPart: 'ms', bare: 'm' });
  } catch (err) {
    throw new Error(`${label}: ${(err as Error).message}`);
  }
  if (ms < MIN_DURATION_MS || ms > MAX_DURATION_MS) throw new Error(`${label} must be between 1 second and 24 hours.`);
  return ms;
}

/** Pomodoro Timer (English only; see src/catalogue). */
export default function Tool() {
  useSeo('pomodoro-timer', copy);
  const [focus, setFocus] = createSignal('25');
  const [short, setShort] = createSignal('5');
  const [long, setLong] = createSignal('15');
  const [every, setEvery] = createSignal('4');
  const [autoStart, setAutoStart] = createSignal(true);
  const [sound, setSound] = createSignal(true);
  const [audioBlocked, setAudioBlocked] = createSignal(false);
  const [now, setNow] = createSignal(Date.now());
  const bell = createBell();
  /** Absolute instants a strike is booked for, so a round change books only the new ones. */
  const booked = new Set<number>();

  const planOrError = createMemo((): PomodoroPlan | Error => {
    try {
      return {
        focusMs: readLength(focus(), 'Focus'),
        shortMs: readLength(short(), 'Short break'),
        longMs: readLength(long(), 'Long break'),
        longEvery: parseNumber(every(), 'Long break after', { integer: true, min: 1, max: 12 }),
      };
    } catch (err) {
      return err as Error;
    }
  });
  // While a field holds a typo, the rounds keep the last plan that made sense.
  const plan = createMemo<PomodoroPlan>((prev) => {
    const p = planOrError();
    return p instanceof Error ? prev : p;
  }, planOrError() as PomodoroPlan);

  const [pomo, setPomo] = createSignal<Pomodoro>(createPomodoro(plan()));
  const phase = () => pomo().countdown.phase;
  const running = () => phase() === 'running';

  /**
   * Book strikes for every round end in the next few hours. With auto-start the
   * whole sequence is known now, so the bells ring on time on the audio clock
   * even while a hidden tab sleeps through the round changes.
   */
  function book(fresh: boolean) {
    if (fresh) {
      bell.cancel();
      booked.clear();
    }
    if (!sound()) return;
    const at = Date.now();
    for (const ms of upcomingEnds(pomo(), plan(), at, HORIZON_MS, autoStart()).slice(0, MAX_BOOKED)) {
      const instant = at + ms;
      if (booked.has(instant)) continue;
      booked.add(instant);
      bell.ringIn(ms, VOLUME);
    }
  }

  const act = (step: (p: Pomodoro, at: number) => Pomodoro) => {
    const at = Date.now();
    setNow(at);
    setPomo((p) => step(p, at));
    book(true);
  };

  async function onStart() {
    if (sound()) setAudioBlocked(!(await bell.unlock()));
    act((p, at) => ({ ...p, countdown: phase() === 'paused' ? resume(p.countdown, at) : start(p.countdown, at) }));
  }

  function onReset() {
    setPomo(createPomodoro(plan()));
    book(true);
  }

  function changePlan(set: (v: string) => void, value: string) {
    set(value);
    setPomo((p) => withPlan(p, plan()));
    if (running()) book(true);
  }

  onMount(() => {
    const original = document.title;
    let shown = original;
    const id = setInterval(() => {
      const at = Date.now();
      setNow(at);
      const before = pomo();
      const after = catchUp(before, plan(), at, autoStart());
      if (after !== before) {
        setPomo(after);
        // Add bells for rounds now in reach; the one ringing for the round that just ended must not be cancelled.
        book(false);
      }
      const title = phase() === 'idle' && after.done === 0 ? original : `${formatRemaining(remainingAt(after.countdown, at))} ${NAMES[after.kind]}`;
      if (title !== shown) document.title = shown = title;
    }, 200);
    onCleanup(() => {
      clearInterval(id);
      bell.close();
      document.title = original;
    });
  });

  const field = (id: string, label: string, value: () => string, set: (v: string) => void) => (
    <CalcField id={id} label={label} value={value()} onInput={(v) => changePlan(set, v)} inputMode="decimal" />
  );

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="pomodoro-timer" preview={Preview}>
        {copy.heroNote}
      </ToolHero>

      <section class="mt-8 rounded border border-border p-6 text-center" aria-label="Pomodoro timer">
        <p class="text-base font-bold text-accent">
          {NAMES[pomo().kind]}
          <Show when={pomo().kind === 'focus'}>
            <span class="font-normal text-muted">
              {' '}
              · round {roundInCycle(pomo(), plan())} of {plan().longEvery}
            </span>
          </Show>
        </p>
        <div role="timer" class="mt-2 font-mono text-6xl font-bold tabular-nums text-fg sm:text-7xl">
          {formatRemaining(remainingAt(pomo().countdown, now()))}
        </div>
        <p class="mt-2 text-sm text-muted">Focus rounds finished: {pomo().done}</p>
        <div class="mt-4 flex flex-wrap justify-center gap-2">
          <Show when={running()} fallback={<Button onClick={() => void onStart()}>{phase() === 'paused' ? 'Resume' : 'Start'}</Button>}>
            <Button onClick={() => act((p, at) => ({ ...p, countdown: pause(p.countdown, at) }))}>Pause</Button>
          </Show>
          <Button variant="outline" color="neutral" onClick={() => act((p, at) => skip(p, plan(), at))}>
            Skip to {NAMES[pomo().kind === 'focus' ? ((pomo().done + 1) % plan().longEvery === 0 ? 'long' : 'short') : 'focus'].toLowerCase()}
          </Button>
          <Button variant="outline" color="neutral" onClick={onReset} disabled={phase() === 'idle' && pomo().done === 0 && pomo().kind === 'focus'}>
            Reset
          </Button>
        </div>
        <Show when={audioBlocked()}>
          <p class="mt-3 text-sm text-muted">
            This browser did not allow sound, so rounds will change silently. The page and its tab title still show each change.
          </p>
        </Show>
      </section>

      <div class="mt-6 space-y-4 rounded border border-border bg-surface p-4">
        <div class="grid grid-cols-2 gap-4 sm:grid-cols-4">
          {field('pomodoro-focus', 'Focus', focus, setFocus)}
          {field('pomodoro-short', 'Short break', short, setShort)}
          {field('pomodoro-long', 'Long break', long, setLong)}
          {field('pomodoro-every', 'Long break after', every, setEvery)}
        </div>
        <p class="text-xs text-muted">
          Lengths in minutes, or like 2:30 or 90s. The long break comes after that many focus rounds. Changes apply from the next round.
        </p>
        <Show when={planOrError() instanceof Error}>
          <p class="rounded border border-danger bg-danger-soft p-3 text-sm text-fg" role="alert">
            {(planOrError() as Error).message}
          </p>
        </Show>
        <div class="flex flex-wrap gap-x-6 gap-y-2">
          <label class="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={autoStart()}
              onChange={(e) => {
                setAutoStart(e.currentTarget.checked);
                if (running()) book(true);
              }}
            />
            Start the next round by itself
          </label>
          <label class="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={sound()}
              onChange={async (e) => {
                const on = e.currentTarget.checked;
                setSound(on);
                // This click is a gesture, so it can unlock sound for a run started silently.
                if (on) setAudioBlocked(!(await bell.unlock()));
                book(true);
              }}
            />
            Ring a bell when a round ends
          </label>
        </div>
      </div>
      <ToolContent route="pomodoro-timer" copy={copy} />
    </main>
  );
}
