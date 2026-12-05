/**
 * Faster or slower with the pitch kept, by atempo's time stretching.
 *
 * The range stops at half and three times: past those, speech turns to smeared
 * syllables, and the offered range is better honest than wide.
 */

export const MIN_TEMPO = 0.5;
export const MAX_TEMPO = 3;

const clamp = (x: number) => Math.min(MAX_TEMPO, Math.max(MIN_TEMPO, x));

export function tempoFilters(tempo: number): string[] {
  return [`atempo=${Number(clamp(tempo).toFixed(6))}`];
}

/** The tempo that makes `duration` seconds last `target`, flagged when out of reach. */
export function tempoToFit(duration: number, target: number): { tempo: number; clamped: boolean } | null {
  if (!(target > 0) || !(duration > 0)) return null;
  const raw = duration / target;
  return { tempo: Number(clamp(raw).toFixed(3)), clamped: raw < MIN_TEMPO || raw > MAX_TEMPO };
}

export const TEMPO_PRESETS = [0.5, 0.75, 0.9, 1.1, 1.25, 1.5, 2] as const;
