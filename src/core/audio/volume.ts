/**
 * Making a file louder or quieter.
 *
 * The presets are named for what a listener hears. Perceived loudness roughly
 * doubles every 10 dB, so "twice as loud" is +10 dB, not the +6 dB that
 * doubles the signal's amplitude.
 */
import { t } from '../video/encode';

export const MIN_DB = -30;
export const MAX_DB = 20;

export const VOLUME_PRESETS = [
  { id: 'half', label: 'Half as loud', db: -10 },
  { id: 'quieter', label: 'A little quieter', db: -4 },
  { id: 'louder', label: 'A little louder', db: 4 },
  { id: 'twice', label: 'Twice as loud', db: 10 },
] as const;

/** How much louder a listener hears a change of `db`, by the 10 dB rule. */
export function perceivedRatio(db: number): number {
  return 2 ** (db / 10);
}

/**
 * Raising the gain pushes peaks past full scale, where they clip into a harsh
 * crackle. With `protectPeaks` a limiter holds them just under, with
 * auto-levelling off so it changes only the peaks and not the gain asked for.
 */
export function volumeFilters(db: number, protectPeaks: boolean): string[] {
  const gain = Math.min(MAX_DB, Math.max(MIN_DB, db));
  return [`volume=${t(gain)}dB`, ...(gain > 0 && protectPeaks ? ['alimiter=limit=0.97:level=0'] : [])];
}
