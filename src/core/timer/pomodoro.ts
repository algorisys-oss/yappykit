/**
 * Pomodoro rounds on top of the countdown (countdown.ts): focus, short break,
 * focus, short break and so on, with a long break after every few focus rounds.
 *
 * Each round is an ordinary Countdown, so pause, resume and the clock format
 * are the stream timer's, already tested. What this adds is the sequence, and
 * one rule that keeps it honest in a background tab: when a round ends, the
 * next one starts AT THE INSTANT THE LAST ONE ENDED, not when the page next
 * woke up to notice. A hidden tab may only wake once a minute, and catchUp
 * replays every round that ended meanwhile, so the schedule never slides.
 */
import { createCountdown, setDuration, type Countdown } from './countdown';

export type RoundKind = 'focus' | 'short' | 'long';

export interface PomodoroPlan {
  focusMs: number;
  shortMs: number;
  longMs: number;
  /** A long break follows every this-many focus rounds. */
  longEvery: number;
}

export interface Pomodoro {
  readonly kind: RoundKind;
  /** Focus rounds finished since the start. */
  readonly done: number;
  readonly countdown: Countdown;
}

export function lengthOf(kind: RoundKind, plan: PomodoroPlan): number {
  return kind === 'focus' ? plan.focusMs : kind === 'short' ? plan.shortMs : plan.longMs;
}

export function createPomodoro(plan: PomodoroPlan): Pomodoro {
  return { kind: 'focus', done: 0, countdown: createCountdown(plan.focusMs) };
}

/** The round after this one, as a pomodoro with `kind` and `done` moved on and no countdown yet decided. */
function following(p: Pomodoro, plan: PomodoroPlan): { kind: RoundKind; done: number } {
  if (p.kind !== 'focus') return { kind: 'focus', done: p.done };
  const done = p.done + 1;
  return { kind: done % plan.longEvery === 0 ? 'long' : 'short', done };
}

function runningFrom(from: number, ms: number): Countdown {
  const c = createCountdown(ms);
  return { phase: 'running', durationMs: c.durationMs, endsAt: from + c.durationMs, remainingMs: c.durationMs };
}

/** A runaway guard: no sane plan ends this many rounds while a tab sleeps. */
const MAX_ROUNDS = 10_000;

/**
 * Bring the rounds up to `now`. Returns the same object when nothing has
 * ended, so a per-frame call does not invalidate anything downstream.
 */
export function catchUp(p: Pomodoro, plan: PomodoroPlan, now: number, autoStart: boolean): Pomodoro {
  let cur = p;
  for (let i = 0; i < MAX_ROUNDS; i++) {
    const c = cur.countdown;
    if (c.phase !== 'running' || c.endsAt === null || c.endsAt > now) break;
    const next = following(cur, plan);
    const ms = lengthOf(next.kind, plan);
    if (!autoStart) return { ...next, countdown: createCountdown(ms) };
    cur = { ...next, countdown: runningFrom(c.endsAt, ms) };
  }
  return cur;
}

/** End the current round now, counted as finished, and go on to the next: running if this one was. */
export function skip(p: Pomodoro, plan: PomodoroPlan, now: number): Pomodoro {
  const next = following(p, plan);
  const ms = lengthOf(next.kind, plan);
  return { ...next, countdown: p.countdown.phase === 'running' ? runningFrom(now, ms) : createCountdown(ms) };
}

/** A changed plan applies to an idle round at once; a round under way keeps the length it started with. */
export function withPlan(p: Pomodoro, plan: PomodoroPlan): Pomodoro {
  if (p.countdown.phase !== 'idle') return p;
  return { ...p, countdown: setDuration(p.countdown, lengthOf(p.kind, plan)) };
}

/** 1 for the first focus round of a cycle, up to plan.longEvery. */
export function roundInCycle(p: Pomodoro, plan: PomodoroPlan): number {
  return (p.done % plan.longEvery) + 1;
}

/**
 * Milliseconds from `now` to every round end inside the horizon, for booking
 * the bell ahead on the audio clock. With auto-start the whole sequence is
 * known in advance, so a hidden tab's bell still rings on time for rounds the
 * page has not woken up to start.
 */
export function upcomingEnds(p: Pomodoro, plan: PomodoroPlan, now: number, horizonMs: number, autoStart: boolean): number[] {
  const out: number[] = [];
  let cur = p;
  while (cur.countdown.phase === 'running' && cur.countdown.endsAt !== null) {
    const at = cur.countdown.endsAt - now;
    if (at > horizonMs || out.length >= MAX_ROUNDS) break;
    out.push(at);
    if (!autoStart) break;
    const next = following(cur, plan);
    cur = { ...next, countdown: runningFrom(cur.countdown.endsAt, lengthOf(next.kind, plan)) };
  }
  return out;
}
