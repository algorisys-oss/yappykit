/**
 * Reaction time: how long between the screen changing and your click.
 *
 * The figure includes your display's lag and your mouse's, a few to a few
 * tens of milliseconds, which no web page can subtract. So it compares best
 * against the same setup, and the page says so rather than pretending to a
 * lab measurement.
 */

/** Faster than this is a guess, not a reaction: visual reaction takes at least about 100 ms. */
export const MIN_HUMAN_MS = 100;

/** A random wait, so the change cannot be timed by rhythm. */
export function nextDelay(random: () => number = Math.random): number {
  return Math.round(1500 + random() * 3000);
}

export interface ReactionStats {
  count: number;
  best: number;
  median: number;
  average: number;
}

export function reactionStats(times: readonly number[]): ReactionStats | null {
  if (times.length === 0) return null;
  const s = [...times].sort((a, b) => a - b);
  const m = s.length >> 1;
  return {
    count: s.length,
    best: Math.round(s[0]!),
    median: Math.round(s.length % 2 ? s[m]! : (s[m - 1]! + s[m]!) / 2),
    average: Math.round(s.reduce((a, b) => a + b, 0) / s.length),
  };
}
