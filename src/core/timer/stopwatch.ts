/**
 * A stopwatch as a value: pure functions, with `now` passed in.
 *
 * Elapsed time is DERIVED from the instant the watch was started, never added
 * up tick by tick, for the reason countdown.ts gives: a background tab's timers
 * are throttled to once a second or once a minute, and a counted stopwatch
 * would lose exactly that much. Laps store the total at the press, so a split
 * is a subtraction and cannot drift either.
 */

export interface Stopwatch {
  /** Wall-clock instant of the latest start. Null while stopped. */
  readonly startedAt: number | null;
  /** Time run before the latest start. */
  readonly bankedMs: number;
  /** Total elapsed at each lap press, in order. */
  readonly laps: readonly number[];
}

export function createStopwatch(): Stopwatch {
  return { startedAt: null, bankedMs: 0, laps: [] };
}

export function elapsedAt(s: Stopwatch, now: number): number {
  return s.bankedMs + (s.startedAt === null ? 0 : Math.max(0, now - s.startedAt));
}

export function start(s: Stopwatch, now: number): Stopwatch {
  return s.startedAt === null ? { ...s, startedAt: now } : s;
}

export function stop(s: Stopwatch, now: number): Stopwatch {
  return s.startedAt === null ? s : { startedAt: null, bankedMs: elapsedAt(s, now), laps: s.laps };
}

export function lap(s: Stopwatch, now: number): Stopwatch {
  return s.startedAt === null ? s : { ...s, laps: [...s.laps, elapsedAt(s, now)] };
}

export interface LapRow {
  n: number;
  splitMs: number;
  totalMs: number;
  mark: 'fastest' | 'slowest' | null;
}

export function lapRows(s: Stopwatch): LapRow[] {
  const rows = s.laps.map((total, i) => ({ n: i + 1, splitMs: total - (s.laps[i - 1] ?? 0), totalMs: total }));
  if (rows.length < 2) return rows.map((r) => ({ ...r, mark: null }));
  const splits = rows.map((r) => r.splitMs);
  const fastest = splits.indexOf(Math.min(...splits));
  const slowest = splits.indexOf(Math.max(...splits));
  return rows.map((r, i) => ({ ...r, mark: i === fastest ? 'fastest' : i === slowest ? 'slowest' : null }));
}

const pad = (n: number) => String(n).padStart(2, '0');

/**
 * "1:01.99". Cut down to the hundredth, never rounded up: a stopwatch that
 * reads 1:02.00 before two seconds have passed is showing time that has not
 * happened yet.
 */
export function formatStopwatch(ms: number): string {
  const cs = Math.floor(Math.max(0, ms) / 10);
  const hundredths = cs % 100;
  const total = Math.floor(cs / 100);
  const s = total % 60;
  const m = Math.floor(total / 60) % 60;
  const h = Math.floor(total / 3600);
  return h > 0 ? `${h}:${pad(m)}:${pad(s)}.${pad(hundredths)}` : `${m}:${pad(s)}.${pad(hundredths)}`;
}
