import { describe, it, expect } from 'vitest';
import { pause, remainingAt, start } from './countdown';
import { catchUp, createPomodoro, roundInCycle, skip, upcomingEnds, withPlan, type PomodoroPlan } from './pomodoro';

const M = 60_000;
const PLAN: PomodoroPlan = { focusMs: 25 * M, shortMs: 5 * M, longMs: 15 * M, longEvery: 4 };
const running = (now = 0) => {
  const p = createPomodoro(PLAN);
  return { ...p, countdown: start(p.countdown, now) };
};

describe('pomodoro rounds', () => {
  it('starts idle on a focus round', () => {
    const p = createPomodoro(PLAN);
    expect(p).toMatchObject({ kind: 'focus', done: 0 });
    expect(p.countdown.phase).toBe('idle');
    expect(remainingAt(p.countdown, 0)).toBe(25 * M);
  });

  it('moves on from each end instant, not from when the page noticed, so a background tab keeps time', () => {
    // Noticed 1 second into the second short break, after a long time asleep.
    const p = catchUp(running(0), PLAN, 55 * M + 1000, true);
    expect(p).toMatchObject({ kind: 'short', done: 2 });
    expect(p.countdown.endsAt).toBe(60 * M);
  });

  it('gives a long break after every fourth focus round', () => {
    const p = catchUp(running(0), PLAN, 115 * M + 1, true);
    expect(p).toMatchObject({ kind: 'long', done: 4 });
    expect(p.countdown.endsAt).toBe(130 * M);
    expect(catchUp(p, PLAN, 130 * M, true)).toMatchObject({ kind: 'focus', done: 4 });
  });

  it('waits at the start of the next round when auto-start is off', () => {
    const p = catchUp(running(0), PLAN, 40 * M, false);
    expect(p).toMatchObject({ kind: 'short', done: 1 });
    expect(p.countdown.phase).toBe('idle');
    expect(remainingAt(p.countdown, 40 * M)).toBe(5 * M);
  });

  it('returns the same value when nothing has ended', () => {
    const p = running(0);
    expect(catchUp(p, PLAN, 10 * M, true)).toBe(p);
  });

  it('skips to the next round now, counting a skipped focus round as done', () => {
    const p = skip(running(0), PLAN, 10 * M);
    expect(p).toMatchObject({ kind: 'short', done: 1 });
    expect(p.countdown.endsAt).toBe(15 * M);
    const idle = skip(createPomodoro(PLAN), PLAN, 0);
    expect(idle.countdown.phase).toBe('idle');
  });

  it('numbers the focus round within its cycle', () => {
    expect(roundInCycle(createPomodoro(PLAN), PLAN)).toBe(1);
    expect(roundInCycle(catchUp(running(0), PLAN, 31 * M, true), PLAN)).toBe(2);
  });

  it('takes a new plan at once when idle, and from the next round when running', () => {
    const shorter = { ...PLAN, focusMs: 50 * M };
    expect(remainingAt(withPlan(createPomodoro(PLAN), shorter).countdown, 0)).toBe(50 * M);
    const p = running(0);
    expect(withPlan(p, shorter)).toBe(p);
  });
});

describe('bell schedule', () => {
  it('lists every round end inside the horizon when rounds start themselves', () => {
    expect(upcomingEnds(running(0), PLAN, 0, 60 * M, true)).toEqual([25 * M, 30 * M, 55 * M, 60 * M]);
  });

  it('lists only the current end when each round waits for a press', () => {
    expect(upcomingEnds(running(0), PLAN, 5 * M, 60 * M, false)).toEqual([20 * M]);
  });

  it('lists nothing while paused or idle', () => {
    const p = running(0);
    expect(upcomingEnds({ ...p, countdown: pause(p.countdown, M) }, PLAN, M, 60 * M, true)).toEqual([]);
    expect(upcomingEnds(createPomodoro(PLAN), PLAN, 0, 60 * M, true)).toEqual([]);
  });
});
