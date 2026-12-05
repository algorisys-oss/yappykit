/**
 * A logarithmic (exponential) sweep: equal time per octave.
 *
 * A linear sweep from 20 Hz to 20 kHz spends 99% of its time above 200 Hz,
 * so the bass flies past in a tenth of a second. Hearing and speakers are
 * judged in octaves, which is why test sweeps are logarithmic. Web Audio's
 * exponentialRampToValueAtTime draws exactly this curve, so the page and the
 * WAV file use it, and this module only predicts it.
 */
import { formatHz } from './notes';

/** Lowest and highest tone offered: inside what a 44.1 kHz file can hold. */
export const MIN_HZ = 10;
export const MAX_HZ = 22000;

export const clampHz = (hz: number): number => (Number.isFinite(hz) ? Math.min(MAX_HZ, Math.max(MIN_HZ, hz)) : MIN_HZ);

export function sweepFrequencyAt(t: number, from: number, to: number, seconds: number): number {
  const p = Math.min(1, Math.max(0, t / seconds));
  return from * (to / from) ** p;
}

export const describeSweep = (from: number, to: number, seconds: number): string =>
  `${formatHz(from)} to ${formatHz(to)} in ${seconds} s`;
