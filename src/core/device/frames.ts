/**
 * Display refresh rate from requestAnimationFrame timestamps.
 *
 * The browser calls rAF once per frame the display shows, so the median gap
 * between calls is one refresh. The median, not the mean, because a single
 * stall (a tab switch, a garbage collection) would drag a mean far off.
 * Gaps well over one refresh are frames the browser did not produce in time.
 *
 * What this measures is the rate the browser renders at, which is the
 * display's rate unless the system caps it: battery saver, a 60 Hz browser
 * limit, or a second monitor at a different rate. The page says so.
 */

/** Rates panels are actually sold at. A measurement within 3% of one is reported as that one. */
export const COMMON_RATES = [24, 30, 48, 50, 60, 72, 75, 85, 90, 120, 144, 165, 170, 180, 200, 240, 280, 360, 480, 500] as const;

/** Enough frames for a stable median: a quarter of a second even at 60 Hz. */
export const MIN_FRAMES = 30;

export interface FrameReport {
  measuredHz: number;
  nominalHz: number | null;
  frameMs: number;
  /** Gaps over 1.5 frames: each is at least one frame the browser missed. */
  dropped: number;
  /** 95th percentile distance from the median gap, in ms: how even the frames are. */
  jitterMs: number;
  frames: number;
}

const median = (xs: number[]) => {
  const s = [...xs].sort((a, b) => a - b);
  const m = s.length >> 1;
  return s.length % 2 ? s[m]! : (s[m - 1]! + s[m]!) / 2;
};

export function analyseFrames(times: readonly number[]): FrameReport | null {
  if (times.length < MIN_FRAMES) return null;
  const gaps = times.slice(1).map((t, i) => t - times[i]!).filter((g) => g > 0);
  const frameMs = median(gaps);
  const measuredHz = 1000 / frameMs;
  const nominal = COMMON_RATES.find((r) => Math.abs(r - measuredHz) / r <= 0.03) ?? null;
  const deviations = gaps.filter((g) => g < frameMs * 1.5).map((g) => Math.abs(g - frameMs)).sort((a, b) => a - b);
  return {
    measuredHz: Math.round(measuredHz * 10) / 10,
    nominalHz: nominal,
    frameMs: Math.round(frameMs * 100) / 100,
    dropped: gaps.filter((g) => g >= frameMs * 1.5).length,
    jitterMs: Math.round((deviations[Math.floor(deviations.length * 0.95)] ?? 0) * 100) / 100,
    frames: times.length,
  };
}
