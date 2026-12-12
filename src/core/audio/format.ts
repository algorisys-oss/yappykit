/**
 * What every audio edit shares: the formats it can write, the quality asked as
 * an outcome, and the facts read from ffmpeg's stream table.
 *
 * Each edit is an `-af` filter chain over the file's first audio stream, so
 * the tools differ only in their filters; this module turns filters into a
 * full argument list. Pure, so it is tested without the engine.
 */
import { AUDIO_FORMATS } from '../video/audio';
import { formatTimecode } from '../video/trim';
import { t } from '../video/encode';

export type OutFormat = 'mp3' | 'm4a' | 'm4r' | 'wav' | 'opus';

export const OUT_FORMATS: Record<OutFormat, { ext: string; mime: string; label: string }> = {
  mp3: { ...AUDIO_FORMATS.mp3, label: 'MP3' },
  m4a: { ...AUDIO_FORMATS.m4a, label: 'M4A' },
  // An iPhone ringtone: the same AAC-in-MP4 as M4A under the extension iOS looks for. Typed as
  // plain bytes on purpose: Firefox renames an audio/mp4 download to .m4a, and sniffs an unknown
  // type's content to the same end; octet-stream is the one type it leaves named as given.
  m4r: { ext: 'm4r', mime: 'application/octet-stream', label: 'M4R (iPhone)' },
  wav: { ...AUDIO_FORMATS.wav, label: 'WAV' },
  // Opus in an Ogg file. ".opus" is the extension RFC 7845 recommends, and it
  // tells players the codec where ".ogg" would suggest Vorbis.
  opus: { ext: 'opus', mime: 'audio/ogg', label: 'Opus' },
};

export const FORMAT_ORDER: readonly OutFormat[] = ['mp3', 'm4a', 'wav', 'opus'];

export type Quality = 'voice' | 'music' | 'best';

export const QUALITIES: ReadonlyArray<{ value: Quality; label: string }> = [
  { value: 'voice', label: 'Voice' },
  { value: 'music', label: 'Music' },
  { value: 'best', label: 'Best' },
];

/**
 * Bitrates per codec for each outcome. Opus needs far less than MP3 for the
 * same result, which is why one "Music" setting is three different numbers.
 */
const BITRATE: Record<Exclude<OutFormat, 'wav'>, Record<Quality, string>> = {
  mp3: { voice: '96k', music: '192k', best: '320k' },
  m4a: { voice: '96k', music: '192k', best: '256k' },
  m4r: { voice: '96k', music: '192k', best: '256k' },
  opus: { voice: '48k', music: '128k', best: '192k' },
};

const BY_EXT: Record<string, OutFormat> = { mp3: 'mp3', m4a: 'm4a', aac: 'm4a', wav: 'wav', wave: 'wav', opus: 'opus' };

/** The input's own format when the engine can write it, else MP3, the one everything plays. */
export function formatFromName(name: string): OutFormat {
  const ext = /\.([a-z0-9]+)$/i.exec(name)?.[1]?.toLowerCase() ?? '';
  return BY_EXT[ext] ?? 'mp3';
}

export function encodeArgs(format: OutFormat, quality: Quality): string[] {
  if (format === 'wav') return ['-c:a', 'pcm_s16le'];
  const rate = ['-b:a', BITRATE[format][quality]];
  if (format === 'mp3') return ['-c:a', 'libmp3lame', ...rate];
  if (format === 'm4a') return ['-c:a', 'aac', ...rate, '-movflags', '+faststart'];
  // ffmpeg picks a muxer from the extension and knows no .m4r, so name it: ipod is the M4A/M4R muxer.
  if (format === 'm4r') return ['-c:a', 'aac', ...rate, '-f', 'ipod', '-movflags', '+faststart'];
  // 10 ms frames: the engine's libopus build overruns its stack on 20 ms
  // frames of 48 kHz stereo and crashes ("memory access out of bounds"),
  // measured on @ffmpeg/core 0.12.10. Shorter frames cost a little efficiency
  // and nothing else. libopus tunes for speech when told the source is a voice.
  return ['-c:a', 'libopus', ...rate, '-frame_duration', '10', ...(quality === 'voice' ? ['-application', 'voip'] : [])];
}

export interface AudioArgsOptions {
  input: string;
  output: string;
  format: OutFormat;
  quality: Quality;
  filters?: readonly string[];
  /** Read only this stretch of the input, in seconds. */
  range?: { start: number; end: number };
  /** Write at this sample rate rather than whatever the filters left. */
  sampleRate?: number;
}

/** The rates an Opus encoder accepts; anything else goes to its native 48 kHz. */
const OPUS_RATES = [48000, 24000, 16000, 12000, 8000];

/**
 * The full argument list for one edit. A range seeks before `-i`, so a cut
 * near the end of a long file does not decode everything in front of it; while
 * transcoding that seek is still sample accurate.
 */
export function buildAudioArgs(o: AudioArgsOptions): string[] {
  const seek = o.range ? ['-ss', t(o.range.start), '-t', t(o.range.end - o.range.start)] : [];
  const filters = o.filters?.length ? ['-af', o.filters.join(',')] : [];
  const rate = o.sampleRate && o.format === 'opus' && !OPUS_RATES.includes(o.sampleRate) ? 48000 : o.sampleRate;
  return [
    ...seek, '-i', o.input, '-map', '0:a:0', '-vn', ...filters,
    ...(rate ? ['-ar', String(rate)] : []),
    ...encodeArgs(o.format, o.quality), o.output,
  ];
}

/** The engine-side output name; runEngine collects anything starting `out-`. */
export function engineOutput(format: OutFormat): string {
  return `out-audio.${OUT_FORMATS[format].ext}`;
}

/** A refusal the page shows as it is: the edit cannot apply to this file. */
export class AudioJobError extends Error {}

const DURATION = /Duration: (\d+):(\d+):(\d+(?:\.\d+)?)/;
const AUDIO_LINE = /Stream #\d+:\d+.*?: Audio: /;
const LAYOUTS: Record<string, number> = { mono: 1, stereo: 2, '2.1': 3, quad: 4, '4.0': 4, '5.0': 5, '5.1': 6, '6.1': 7, '7.1': 8 };

export function durationFrom(lines: readonly string[]): number | null {
  for (const line of lines) {
    const m = DURATION.exec(line);
    if (m) return Number(m[1]) * 3600 + Number(m[2]) * 60 + Number(m[3]);
  }
  return null;
}

const firstAudio = (lines: readonly string[]) => lines.find((l) => AUDIO_LINE.test(l));

export function sampleRateFrom(lines: readonly string[]): number | null {
  const m = /, (\d+) Hz\b/.exec(firstAudio(lines) ?? '');
  return m ? Number(m[1]) : null;
}

export function channelsFrom(lines: readonly string[]): number | null {
  const line = firstAudio(lines);
  if (!line) return null;
  const counted = /, (\d+) channels\b/.exec(line);
  if (counted) return Number(counted[1]);
  const named = /Hz, ([a-z0-9.]+)(?:\([a-z]+\))?,/.exec(line);
  return named ? (LAYOUTS[named[1]!] ?? null) : null;
}

/** "1.50 s" under a minute, where the hundredths matter; "01:05.3" past it. */
export function formatSeconds(sec: number): string {
  return sec < 60 ? `${sec.toFixed(2)} s` : formatTimecode(sec);
}
