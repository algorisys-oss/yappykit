/**
 * The audio trimmer's one rule: a start and an end inside the file. The cut
 * itself is buildAudioArgs with a range.
 */

/** Shorter than this is a slip of the field, not a clip anyone wants. */
export const MIN_TRIM_SEC = 0.05;

export function clampTrim(start: number, end: number, duration: number): { start: number; end: number } | null {
  if (!Number.isFinite(start) || !Number.isFinite(end)) return null;
  const a = Math.max(0, start);
  const b = Math.min(duration, end);
  return b - a >= MIN_TRIM_SEC ? { start: a, end: b } : null;
}
