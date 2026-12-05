import { describe, expect, it } from 'vitest';
import { buildConvertArgs, explainConvert, planConvert, vp8Kbps } from './convert';
import type { MediaInfo } from './probe';

const info = (video: string | null, audio: string | null, width = 320, height = 240, fps: number | null = 15): MediaInfo => ({
  format: 'x',
  durationSec: 2,
  bitrateKbps: null,
  video: video ? { codec: video, profile: null, pixFmt: 'yuv420p', width, height, sar: [1, 1], fps, bitrateKbps: null, rotation: 0 } : null,
  audio: audio ? [{ codec: audio, profile: null, sampleRate: 48000, channels: 'mono', channelCount: 1, bitrateKbps: null }] : [],
});

describe('planConvert', () => {
  it('copies both streams when MP4 can hold them as they are (MOV or MKV of H.264 and AAC)', () => {
    expect(planConvert(info('h264', 'aac'), 'mp4')).toMatchObject({ video: 'copy', audio: 'copy', ext: 'mp4', mime: 'video/mp4' });
    expect(planConvert(info('hevc', 'mp3'), 'mp4')).toMatchObject({ video: 'copy', audio: 'copy' });
  });

  it('re-encodes only the stream MP4 cannot hold', () => {
    expect(planConvert(info('h264', 'opus'), 'mp4')).toMatchObject({ video: 'copy', audio: 'encode' });
    expect(planConvert(info('vp9', 'aac'), 'mp4')).toMatchObject({ video: 'encode', audio: 'copy' });
    expect(planConvert(info('vp9', 'opus'), 'mp4')).toMatchObject({ video: 'encode', audio: 'encode' });
  });

  it('copies VP8, VP9 and AV1 with Opus or Vorbis into WebM, and encodes the rest', () => {
    expect(planConvert(info('vp9', 'opus'), 'webm')).toMatchObject({ video: 'copy', audio: 'copy', ext: 'webm', mime: 'video/webm' });
    expect(planConvert(info('av1', 'vorbis'), 'webm')).toMatchObject({ video: 'copy', audio: 'copy' });
    expect(planConvert(info('h264', 'aac'), 'webm')).toMatchObject({ video: 'encode', audio: 'encode' });
  });

  it('knows when there is no sound', () => {
    expect(planConvert(info('vp9', null), 'mp4')).toMatchObject({ video: 'encode', audio: 'none' });
  });

  it('refuses a file with no picture', () => {
    expect(() => planConvert(info(null, 'aac'), 'mp4')).toThrow(/no video/i);
  });
});

describe('vp8Kbps', () => {
  it('scales with pixels a second, within a floor and a ceiling', () => {
    expect(vp8Kbps(640, 360, 30)).toBe(691);
    expect(vp8Kbps(320, 240, 15)).toBe(300);
    expect(vp8Kbps(3840, 2160, 60)).toBe(8000);
    expect(vp8Kbps(640, 360, null)).toBe(691);
  });
});

describe('buildConvertArgs', () => {
  it('copies into MP4 with faststart', () => {
    const plan = planConvert(info('h264', 'aac'), 'mp4');
    expect(buildConvertArgs(plan, info('h264', 'aac'), 'in-0.mov', 'out-video.mp4')).toEqual([
      '-i', 'in-0.mov', '-map', '0:v:0', '-map', '0:a:0', '-c:v', 'copy', '-c:a', 'copy', '-movflags', '+faststart', 'out-video.mp4',
    ]);
  });

  it('tags copied HEVC as hvc1, which Apple players need', () => {
    const plan = planConvert(info('hevc', 'aac'), 'mp4');
    expect(buildConvertArgs(plan, info('hevc', 'aac'), 'in-0.mkv', 'out-video.mp4')).toContain('hvc1');
  });

  it('encodes H.264 with even dimensions and AAC for MP4', () => {
    const src = info('vp9', 'opus');
    const args = buildConvertArgs(planConvert(src, 'mp4'), src, 'in-0.webm', 'out-video.mp4');
    expect(args.join(' ')).toContain('-vf pad=ceil(iw/2)*2:ceil(ih/2)*2 -c:v libx264 -preset veryfast -crf 20 -pix_fmt yuv420p');
    expect(args.join(' ')).toContain('-c:a aac -b:a 128k');
  });

  it('encodes VP8 and Vorbis for WebM, sized to the picture', () => {
    const src = info('h264', 'aac', 640, 360, 30);
    const args = buildConvertArgs(planConvert(src, 'webm'), src, 'in-0.mp4', 'out-video.webm');
    expect(args.join(' ')).toContain('-c:v libvpx -deadline realtime -cpu-used 8 -crf 10 -b:v 691k -pix_fmt yuv420p');
    expect(args.join(' ')).toContain('-c:a libvorbis -q:a 4');
    expect(args).not.toContain('-movflags');
  });

  it('leaves audio out of a silent clip rather than mapping a stream that is not there', () => {
    const src = info('vp9', null);
    const args = buildConvertArgs(planConvert(src, 'mp4'), src, 'in-0.webm', 'out-video.mp4');
    expect(args).not.toContain('0:a:0');
    expect(args).toContain('-an');
  });
});

describe('explainConvert', () => {
  it('says which streams were copied and which were re-encoded', () => {
    expect(explainConvert({ video: 'copy', audio: 'copy' }, 'mp4')).toBe('Copied the picture and the sound as they are. Nothing was re-encoded, so no quality was lost.');
    expect(explainConvert({ video: 'copy', audio: 'encode' }, 'mp4')).toBe('Copied the picture as it is and re-encoded the sound to AAC, which MP4 needs.');
    expect(explainConvert({ video: 'encode', audio: 'copy' }, 'webm')).toBe('Re-encoded the picture to VP8 and copied the sound as it is.');
    expect(explainConvert({ video: 'encode', audio: 'encode' }, 'webm')).toBe('Re-encoded the picture to VP8 and the sound to Vorbis, which WebM needs.');
    expect(explainConvert({ video: 'encode', audio: 'none' }, 'mp4')).toBe('Re-encoded the picture to H.264. The file has no sound.');
    expect(explainConvert({ video: 'copy', audio: 'none' }, 'mp4')).toBe('Copied the picture as it is. Nothing was re-encoded, so no quality was lost. The file has no sound.');
  });
});
