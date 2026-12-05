/**
 * Bringing a file to a standard loudness, measured in LUFS (EBU R128).
 *
 * loudnorm runs in one pass here, in its dynamic mode: it adjusts the gain as
 * it goes so the whole file lands near the target, and caps true peaks. It
 * works at 192 kHz internally, so the output is set back to the source rate.
 * That is done with -ar rather than an aresample filter after loudnorm: in the
 * engine's ffmpeg 5.1 that filter cannot settle a channel layout for a WAV
 * whose layout was only guessed, and the job fails.
 */
import { t } from '../video/encode';

/** loudnorm's accepted range for the integrated target. */
export const MIN_LUFS = -70;
export const MAX_LUFS = -5;

export interface LoudnessTarget {
  lufs: number;
  /** The ceiling for true peaks, in dBTP. */
  truePeak: number;
}

export const LOUDNESS_TARGETS = [
  { id: 'podcast', label: 'Podcast and voice', lufs: -16, truePeak: -1.5 },
  { id: 'music', label: 'Music streaming', lufs: -14, truePeak: -1 },
  { id: 'broadcast', label: 'Broadcast', lufs: -23, truePeak: -1 },
] as const;

export function normalizeFilters(target: LoudnessTarget): string[] {
  const lufs = Math.min(MAX_LUFS, Math.max(MIN_LUFS, target.lufs));
  return [`loudnorm=I=${t(lufs)}:TP=${t(target.truePeak)}:LRA=11`];
}

export function normalizeRate(sampleRate: number | null): number {
  return sampleRate ?? 48000;
}
