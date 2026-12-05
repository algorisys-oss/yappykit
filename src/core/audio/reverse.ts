/**
 * Playing a file backwards.
 *
 * The last sample has to come out first, so areverse holds the whole decoded
 * file in memory before it writes anything. Decoded audio is 32-bit float, far
 * bigger than the file, and the engine's memory is limited, so a file past the
 * cap is refused up front instead of failing halfway.
 */
import { AudioJobError } from './format';

/** About 27 minutes of 48 kHz stereo, leaving the engine room for everything else. */
export const MAX_REVERSE_BYTES = 600 * 1024 * 1024;

export function decodedBytes(duration: number, sampleRate: number, channels: number): number {
  return duration * sampleRate * channels * 4;
}

export function reverseFilters(duration: number, sampleRate: number | null, channels: number | null): string[] {
  const rate = sampleRate ?? 48000;
  const ch = channels ?? 2;
  if (decodedBytes(duration, rate, ch) > MAX_REVERSE_BYTES) {
    const minutes = Math.floor(MAX_REVERSE_BYTES / (rate * ch * 4) / 60);
    throw new AudioJobError(
      `Reversing needs the whole file in memory, and this one is too long. At this file's sample rate the limit is about ${minutes} minutes. Trim it first, then reverse the parts.`,
    );
  }
  return ['areverse'];
}
