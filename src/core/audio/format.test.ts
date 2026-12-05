import { describe, it, expect } from 'vitest';
import {
  formatFromName,
  encodeArgs,
  buildAudioArgs,
  durationFrom,
  sampleRateFrom,
  channelsFrom,
  formatSeconds,
  engineOutput,
  OUT_FORMATS,
} from './format';

const WAV = [
  'Input #0, wav, from \'in-0.wav\':',
  '  Duration: 00:00:02.00, bitrate: 512 kb/s',
  '  Stream #0:0: Audio: pcm_s16le ([1][0][0][0] / 0x0001), 16000 Hz, stereo, s16, 512 kb/s',
];
const WEBM = [
  '  Duration: 00:01:02.01, start: -0.007000, bitrate: 166 kb/s',
  '  Stream #0:0: Video: vp9 (Profile 0), yuv420p(tv, progressive), 320x240, SAR 1:1 DAR 4:3, 15 fps, 15 tbr, 1k tbn',
  '  Stream #0:1: Audio: opus, 48000 Hz, mono, fltp',
];

describe('formatFromName', () => {
  it('keeps a format the engine can write', () => {
    expect(formatFromName('talk.mp3')).toBe('mp3');
    expect(formatFromName('Voice Memo.M4A')).toBe('m4a');
    expect(formatFromName('take.aac')).toBe('m4a');
    expect(formatFromName('tone.wav')).toBe('wav');
    expect(formatFromName('note.opus')).toBe('opus');
  });
  it('falls back to MP3 for anything else', () => {
    expect(formatFromName('song.flac')).toBe('mp3');
    expect(formatFromName('clip.webm')).toBe('mp3');
    expect(formatFromName('noext')).toBe('mp3');
  });
});

describe('encodeArgs', () => {
  it('writes WAV as 16-bit PCM whatever the quality', () => {
    expect(encodeArgs('wav', 'voice')).toEqual(['-c:a', 'pcm_s16le']);
  });
  it('picks a bitrate from the quality, per codec', () => {
    expect(encodeArgs('mp3', 'music')).toEqual(['-c:a', 'libmp3lame', '-b:a', '192k']);
    expect(encodeArgs('mp3', 'best')).toEqual(['-c:a', 'libmp3lame', '-b:a', '320k']);
    expect(encodeArgs('m4a', 'voice')).toEqual(['-c:a', 'aac', '-b:a', '96k', '-movflags', '+faststart']);
    expect(encodeArgs('opus', 'voice')).toEqual(['-c:a', 'libopus', '-b:a', '48k', '-frame_duration', '10', '-application', 'voip']);
    expect(encodeArgs('opus', 'music')).toEqual(['-c:a', 'libopus', '-b:a', '128k', '-frame_duration', '10']);
  });
});

describe('buildAudioArgs', () => {
  it('takes the first audio stream, runs the filters and encodes', () => {
    expect(
      buildAudioArgs({ input: 'in-0.wav', output: 'out-audio.mp3', format: 'mp3', quality: 'music', filters: ['areverse'] }),
    ).toEqual(['-i', 'in-0.wav', '-map', '0:a:0', '-vn', '-af', 'areverse', '-c:a', 'libmp3lame', '-b:a', '192k', 'out-audio.mp3']);
  });
  it('leaves -af out when there is nothing to filter', () => {
    expect(buildAudioArgs({ input: 'a.wav', output: 'out-audio.wav', format: 'wav', quality: 'best' })).toEqual([
      '-i', 'a.wav', '-map', '0:a:0', '-vn', '-c:a', 'pcm_s16le', 'out-audio.wav',
    ]);
  });
  it('seeks the input before reading it when given a range', () => {
    const args = buildAudioArgs({ input: 'a.wav', output: 'out-audio.wav', format: 'wav', quality: 'best', range: { start: 0.25, end: 1.75 } });
    expect(args.slice(0, 6)).toEqual(['-ss', '0.25', '-t', '1.5', '-i', 'a.wav']);
  });
});

describe('output sample rate', () => {
  it('sets the rate when asked', () => {
    const args = buildAudioArgs({ input: 'a.wav', output: 'out-audio.mp3', format: 'mp3', quality: 'music', sampleRate: 44100 });
    expect(args.slice(-6)).toEqual(['-ar', '44100', '-c:a', 'libmp3lame', '-b:a', '192k', 'out-audio.mp3'].slice(-6));
    expect(args).toContain('-ar');
  });
  it('moves Opus to 48 kHz when the rate is one Opus cannot take', () => {
    const at = (rate: number) => {
      const args = buildAudioArgs({ input: 'a.wav', output: 'out-audio.opus', format: 'opus', quality: 'music', sampleRate: rate });
      return args[args.indexOf('-ar') + 1];
    };
    expect(at(44100)).toBe('48000');
    expect(at(16000)).toBe('16000');
  });
});

describe('reading the stream table', () => {
  it('reads the duration', () => {
    expect(durationFrom(WAV)).toBe(2);
    expect(durationFrom(WEBM)).toBeCloseTo(62.01, 5);
    expect(durationFrom(['  Duration: N/A, bitrate: N/A'])).toBeNull();
  });
  it('reads the first audio stream, not the video', () => {
    expect(sampleRateFrom(WAV)).toBe(16000);
    expect(sampleRateFrom(WEBM)).toBe(48000);
    expect(channelsFrom(WAV)).toBe(2);
    expect(channelsFrom(WEBM)).toBe(1);
  });
  it('knows surround layouts and counted channels', () => {
    expect(channelsFrom(['Stream #0:0: Audio: aac (LC), 48000 Hz, 5.1, fltp, 384 kb/s'])).toBe(6);
    expect(channelsFrom(['Stream #0:0: Audio: pcm_s16le, 48000 Hz, 3 channels, s16'])).toBe(3);
    expect(channelsFrom(['Stream #0:0: Video: h264'])).toBeNull();
  });
});

describe('formatSeconds', () => {
  it('shows short clips to the hundredth', () => {
    expect(formatSeconds(1.5)).toBe('1.50 s');
    expect(formatSeconds(1.619875)).toBe('1.62 s');
  });
  it('switches to minutes past a minute', () => {
    expect(formatSeconds(65.3)).toBe('01:05.3');
  });
});

it('names the engine output after its format', () => {
  expect(engineOutput('opus')).toBe(`out-audio.${OUT_FORMATS.opus.ext}`);
  expect(OUT_FORMATS.opus.ext).toBe('opus');
});
