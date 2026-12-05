/**
 * Speed like a tape or a record: faster is higher, slower is lower.
 *
 * asetrate relabels the samples with a higher rate, so they play faster and
 * every frequency rises by the same factor; aresample then converts back to the
 * source rate so the file plays everywhere. Keeping the pitch is ./tempo.
 */
import { AudioJobError } from './format';

export const MIN_RATE = 0.25;
export const MAX_RATE = 4;

export function semitonesFor(speed: number): number {
  return 12 * Math.log2(speed);
}

export function tapeFilters(speed: number, sampleRate: number | null): string[] {
  if (!sampleRate) throw new AudioJobError('The sample rate of this file could not be read, so its speed cannot be changed.');
  const s = Math.min(MAX_RATE, Math.max(MIN_RATE, speed));
  return [`asetrate=${Math.round(sampleRate * s)}`, `aresample=${sampleRate}`];
}
