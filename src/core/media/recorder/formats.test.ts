import { describe, expect, it } from 'vitest';
import { extForMime, recordingFormats, recordingName } from './formats';

const only = (...types: string[]) => (t: string) => types.includes(t);

describe('recordingFormats', () => {
  it('offers WebM with Opus for audio in Chromium and Firefox', () => {
    const f = recordingFormats('audio', only('audio/webm;codecs=opus', 'audio/webm', 'audio/ogg;codecs=opus'));
    expect(f.map((x) => x.mimeType)).toEqual(['audio/webm;codecs=opus', 'audio/ogg;codecs=opus']);
    expect(f[0]).toMatchObject({ container: 'webm', ext: 'webm', label: 'WebM' });
  });

  it('offers MP4 with AAC for audio in Safari', () => {
    const f = recordingFormats('audio', only('audio/mp4', 'audio/mp4;codecs=mp4a.40.2'));
    expect(f).toHaveLength(1);
    expect(f[0]).toMatchObject({ container: 'mp4', ext: 'm4a', mimeType: 'audio/mp4;codecs=mp4a.40.2' });
  });

  it('keeps one choice per container, the first supported', () => {
    const f = recordingFormats('video', only('video/webm;codecs=vp8,opus', 'video/webm', 'video/mp4'));
    expect(f.map((x) => [x.container, x.mimeType])).toEqual([
      ['webm', 'video/webm;codecs=vp8,opus'],
      ['mp4', 'video/mp4'],
    ]);
    expect(f[1]!.ext).toBe('mp4');
  });

  it('is empty when nothing is supported, and survives a throwing probe', () => {
    expect(recordingFormats('video', () => false)).toEqual([]);
    expect(
      recordingFormats('audio', () => {
        throw new Error('no');
      }),
    ).toEqual([]);
  });
});

describe('extForMime', () => {
  it('reads the container from what the recorder actually produced', () => {
    expect(extForMime('audio/webm;codecs=opus', 'audio')).toBe('webm');
    expect(extForMime('video/x-matroska;codecs=avc1', 'video')).toBe('mkv');
    expect(extForMime('audio/mp4', 'audio')).toBe('m4a');
    expect(extForMime('video/mp4;codecs=avc1', 'video')).toBe('mp4');
    expect(extForMime('audio/ogg', 'audio')).toBe('ogg');
    expect(extForMime('', 'video')).toBe('webm');
  });
});

describe('recordingName', () => {
  it('names a recording by its local start time, so files sort', () => {
    expect(recordingName('recording', new Date(2026, 11, 5, 14, 30, 7), 'webm')).toBe('recording-2026-12-05-143007.webm');
    expect(recordingName('screen', new Date(2026, 0, 2, 3, 4, 5), 'mp4')).toBe('screen-2026-01-02-030405.mp4');
  });
});
