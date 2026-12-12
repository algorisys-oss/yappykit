/**
 * Stick drift: where a controller's stick rests when nobody is touching it.
 *
 * A healthy stick reports close to (0, 0) at rest. A worn one rests off
 * centre, and the game reads that as a push. Games hide small offsets with a
 * deadzone, commonly 0.1 to 0.2 of the stick's travel, so the verdict is
 * placed against that: under FINE nothing will notice, under MILD a default
 * deadzone hides it, above that it moves your character on its own.
 */
export const DRIFT_LIMITS = { fine: 0.05, mild: 0.15 } as const;

/** About a second of samples at 60 Hz before judging. */
export const MIN_SAMPLES = 60;

export interface DriftReport {
  /** The average resting position. */
  rest: { x: number; y: number };
  /** The furthest the stick sat from centre during the sample. */
  max: number;
  verdict: 'fine' | 'mild' | 'drift';
}

export function analyseDrift(samples: readonly { x: number; y: number }[]): DriftReport | null {
  if (samples.length < MIN_SAMPLES) return null;
  const rest = {
    x: samples.reduce((n, s) => n + s.x, 0) / samples.length,
    y: samples.reduce((n, s) => n + s.y, 0) / samples.length,
  };
  const max = Math.max(...samples.map((s) => Math.hypot(s.x, s.y)));
  return {
    rest: { x: Math.round(rest.x * 1000) / 1000, y: Math.round(rest.y * 1000) / 1000 },
    max: Math.round(max * 1000) / 1000,
    verdict: max < DRIFT_LIMITS.fine ? 'fine' : max < DRIFT_LIMITS.mild ? 'mild' : 'drift',
  };
}
