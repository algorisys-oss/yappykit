import { describe, expect, it } from 'vitest';
import { IPHONE_MAX_SEC, ringtoneRange, ringtoneArgs } from './ringtone';
import { encodeArgs, OUT_FORMATS } from './format';

describe('ringtoneRange', () => {
  it('keeps the asked length from the start', () => {
    expect(ringtoneRange(12, 30, 200, 'iphone')).toEqual({ start: 12, end: 42 });
  });
  it('stops at the end of the song', () => {
    expect(ringtoneRange(190, 30, 200, 'iphone')).toEqual({ start: 190, end: 200 });
  });
  it('caps an iPhone ringtone at 40 seconds, but not an Android one', () => {
    expect(ringtoneRange(0, 60, 200, 'iphone')).toEqual({ start: 0, end: IPHONE_MAX_SEC });
    expect(ringtoneRange(0, 60, 200, 'android')).toEqual({ start: 0, end: 60 });
  });
  it('refuses a start past the end', () => {
    expect(ringtoneRange(200, 30, 200, 'iphone')).toBeNull();
  });
});

describe('M4R output', () => {
  it('is AAC written by the ipod muxer, since ffmpeg does not know the .m4r extension', () => {
    const args = encodeArgs('m4r', 'music');
    expect(args).toEqual(expect.arrayContaining(['-c:a', 'aac', '-f', 'ipod']));
    expect(OUT_FORMATS.m4r.ext).toBe('m4r');
  });
});

describe('ringtoneArgs', () => {
  it('seeks, cuts, fades and encodes', () => {
    const a = ringtoneArgs({ input: 'in-0.mp3', output: 'out-audio.m4r', range: { start: 10, end: 40 }, fadeIn: 1, fadeOut: 2, format: 'm4r' });
    expect(a.slice(0, 4)).toEqual(['-ss', '10', '-t', '30']);
    expect(a).toContain('afade=t=in:st=0:d=1,afade=t=out:st=28:d=2');
    expect(a.at(-1)).toBe('out-audio.m4r');
  });
});
