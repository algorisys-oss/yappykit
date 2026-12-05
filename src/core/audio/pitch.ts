/**
 * Moving the pitch with the length kept.
 *
 * It is ./speed and ./tempo together: asetrate raises everything by the ratio
 * and shortens the file by it, then atempo stretches the file back to its
 * length without touching the pitch. The tempo is worked out from the rate
 * after rounding to whole samples, so the length comes back exact.
 */
import { AudioJobError } from './format';

export const MIN_SEMITONES = -12;
export const MAX_SEMITONES = 12;

export function pitchRatio(semitones: number): number {
  return 2 ** (semitones / 12);
}

export function pitchFilters(semitones: number, sampleRate: number | null): string[] {
  if (!sampleRate) throw new AudioJobError('The sample rate of this file could not be read, so its pitch cannot be changed.');
  const s = Math.min(MAX_SEMITONES, Math.max(MIN_SEMITONES, semitones));
  const rate = Math.round(sampleRate * pitchRatio(s));
  return [`asetrate=${rate}`, `aresample=${sampleRate}`, `atempo=${Number((sampleRate / rate).toFixed(6))}`];
}

export const PITCH_STEPS = [
  { value: '-12', label: 'Octave down' },
  { value: '-2', label: 'Whole step down' },
  { value: '-1', label: 'Half step down' },
  { value: '1', label: 'Half step up' },
  { value: '2', label: 'Whole step up' },
  { value: '12', label: 'Octave up' },
] as const;
