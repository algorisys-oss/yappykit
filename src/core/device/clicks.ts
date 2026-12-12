/** Clicks per second over a timed run, and the shortest gap between two clicks. */
export interface ClickStats {
  clicks: number;
  cps: number;
  fastestGap: number | null;
}

export function clickStats(times: readonly number[], durationMs: number): ClickStats {
  const gaps = times.slice(1).map((t, i) => t - times[i]!);
  return {
    clicks: times.length,
    cps: Math.round((times.length / (durationMs / 1000)) * 100) / 100,
    fastestGap: gaps.length ? Math.round(Math.min(...gaps)) : null,
  };
}
