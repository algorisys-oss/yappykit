import { describe, it, expect } from 'vitest';
import { buildJoinArgs, joinDuration } from './join';
import { AudioJobError } from './format';

const wav = { name: 'in-0.wav', lines: ['  Stream #0:0: Audio: pcm_s16le, 16000 Hz, stereo, s16, 512 kb/s'] };
const webm = {
  name: 'in-1.webm',
  lines: ['  Stream #0:0: Video: vp9, yuv420p, 320x240', '  Stream #0:1: Audio: opus, 48000 Hz, mono, fltp'],
};

describe('buildJoinArgs', () => {
  it('brings every input to one rate and layout, then concatenates', () => {
    expect(buildJoinArgs([wav, webm], { output: 'out-audio.wav', format: 'wav', quality: 'music', gap: 0, labels: ['a', 'b'] })).toEqual([
      '-i', 'in-0.wav',
      '-i', 'in-1.webm',
      '-filter_complex',
      '[0:a:0]aresample=48000,aformat=sample_fmts=fltp:channel_layouts=stereo,asetpts=PTS-STARTPTS[a0];' +
        '[1:a:0]aresample=48000,aformat=sample_fmts=fltp:channel_layouts=stereo,asetpts=PTS-STARTPTS[a1];' +
        '[a0][a1]concat=n=2:v=0:a=1[out]',
      '-map', '[out]',
      '-c:a', 'pcm_s16le',
      'out-audio.wav',
    ]);
  });
  it('stays mono when every input is mono, and pads all but the last for a gap', () => {
    const args = buildJoinArgs([webm, webm], { output: 'out-audio.mp3', format: 'mp3', quality: 'voice', gap: 0.5, labels: ['a', 'b'] });
    const graph = args[args.indexOf('-filter_complex') + 1]!;
    expect(graph).toContain('[0:a:0]aresample=48000,aformat=sample_fmts=fltp:channel_layouts=mono,apad=pad_dur=0.5,asetpts');
    expect(graph).toContain('[1:a:0]aresample=48000,aformat=sample_fmts=fltp:channel_layouts=mono,asetpts');
  });
  it('names the file that has no sound', () => {
    const silent = { name: 'in-1.mp4', lines: ['  Stream #0:0: Video: h264'] };
    expect(() =>
      buildJoinArgs([wav, silent], { output: 'out-audio.wav', format: 'wav', quality: 'music', gap: 0, labels: ['a.wav', 'screen.mp4'] }),
    ).toThrow(new AudioJobError('"screen.mp4" has no sound to join.'));
  });
  it('needs two files', () => {
    expect(() => buildJoinArgs([wav], { output: 'out-audio.wav', format: 'wav', quality: 'music', gap: 0, labels: ['a'] })).toThrow(AudioJobError);
  });
});

it('adds the gaps between files to the length', () => {
  expect(joinDuration([2, 2.01], 0.5)).toBeCloseTo(4.51, 5);
  expect(joinDuration([2], 1)).toBe(2);
});
