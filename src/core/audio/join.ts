/**
 * Joining several files' sound into one.
 *
 * concat needs every piece in one sample rate and channel layout, and files
 * from different sources rarely agree, so each is converted first: to the
 * highest rate among them, so nothing is downsampled for the sake of another
 * file, and to stereo if any of them is stereo. A video file's soundtrack is
 * as good an input as an audio file.
 */
import { t } from '../video/encode';
import { AudioJobError, channelsFrom, encodeArgs, sampleRateFrom, type OutFormat, type Quality } from './format';
import type { EngineInput } from '../video/ffmpeg';

export interface JoinOptions {
  output: string;
  format: OutFormat;
  quality: Quality;
  /** Silence between files, in seconds. */
  gap: number;
  /** The visitor's names for the inputs, for messages. */
  labels: readonly string[];
}

export function buildJoinArgs(inputs: readonly Pick<EngineInput, 'name' | 'lines'>[], o: JoinOptions): string[] {
  if (inputs.length < 2) throw new AudioJobError('Add at least two files to join.');
  const rates: number[] = [];
  let stereo = false;
  inputs.forEach((input, i) => {
    const rate = sampleRateFrom(input.lines);
    if (rate === null) throw new AudioJobError(`"${o.labels[i] ?? input.name}" has no sound to join.`);
    rates.push(rate);
    if ((channelsFrom(input.lines) ?? 2) > 1) stereo = true;
  });
  const rate = Math.max(...rates);
  const layout = stereo ? 'stereo' : 'mono';
  const chains = inputs.map((_, i) => {
    const pad = o.gap > 0 && i < inputs.length - 1 ? `,apad=pad_dur=${t(o.gap)}` : '';
    return `[${i}:a:0]aresample=${rate},aformat=sample_fmts=fltp:channel_layouts=${layout}${pad},asetpts=PTS-STARTPTS[a${i}]`;
  });
  const all = inputs.map((_, i) => `[a${i}]`).join('');
  return [
    ...inputs.flatMap((input) => ['-i', input.name]),
    '-filter_complex', `${chains.join(';')};${all}concat=n=${inputs.length}:v=0:a=1[out]`,
    '-map', '[out]',
    ...encodeArgs(o.format, o.quality),
    o.output,
  ];
}

export function joinDuration(durations: readonly number[], gap: number): number {
  return durations.reduce((a, b) => a + b, 0) + Math.max(0, gap) * Math.max(0, durations.length - 1);
}
