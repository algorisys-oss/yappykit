/**
 * Ringtone Maker and MP3 to M4R: the stretch of a song to keep, and the
 * ffmpeg arguments that cut, fade and encode it.
 *
 * iOS will not accept a ringtone longer than 40 seconds (alert tones: 30), so
 * an iPhone ringtone is capped there. Android takes any length.
 */
import { buildAudioArgs, type OutFormat } from './format';
import { fadeFilters } from './fade';

export const IPHONE_MAX_SEC = 40;
export const DEFAULT_RINGTONE_SEC = 30;

export type Phone = 'iphone' | 'android';

/** The range to keep, or null when the start is at or past the end of the song. */
export function ringtoneRange(start: number, length: number, duration: number, phone: Phone): { start: number; end: number } | null {
  const s = Math.max(0, start);
  if (s >= duration) return null;
  const len = Math.max(1, phone === 'iphone' ? Math.min(length, IPHONE_MAX_SEC) : length);
  return { start: s, end: Math.min(duration, s + len) };
}

export function ringtoneArgs(o: {
  input: string;
  output: string;
  range: { start: number; end: number };
  fadeIn: number;
  fadeOut: number;
  format: OutFormat;
}): string[] {
  return buildAudioArgs({
    input: o.input,
    output: o.output,
    format: o.format,
    quality: 'music',
    range: o.range,
    filters: fadeFilters(o.fadeIn, o.fadeOut, o.range.end - o.range.start),
  });
}
