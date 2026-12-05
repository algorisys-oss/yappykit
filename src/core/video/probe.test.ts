import { describe, expect, it } from 'vitest';
import { containerLabel, describeMedia, displaySize, parseProbe } from './probe';

// Stream tables exactly as this site's ffmpeg.wasm build (5.1) prints them.
const WEBM = [
  "Input #0, matroska,webm, from 'in-0.webm':",
  '  Metadata:',
  '    ENCODER         : Lavf63.5.101',
  '  Duration: 00:00:02.01, start: -0.007000, bitrate: 166 kb/s',
  '  Stream #0:0: Video: vp9 (Profile 0), yuv420p(tv, progressive), 320x240, SAR 1:1 DAR 4:3, 15 fps, 15 tbr, 1k tbn',
  '    Metadata:',
  '      ENCODER         : Lavc63.6.101 libvpx-vp9',
  '  Stream #0:1: Audio: opus, 48000 Hz, mono, fltp',
  'At least one output file must be specified',
];

const PHONE_MOV = [
  "Input #0, mov,mp4,m4a,3gp,3g2,mj2, from 'in-0.mov':",
  '  Duration: 00:00:01.00, start: 0.000000, bitrate: 5001 kb/s',
  '  Stream #0:0[0x1]: Video: hevc (Main) (hvc1 / 0x31637668), yuv420p(tv, progressive), 1920x1080 [SAR 1:1 DAR 16:9], 4756 kb/s, 29.97 fps, 29.97 tbr, 30k tbn (default)',
  '    Side data:',
  '      displaymatrix: rotation of -90.00 degrees',
  '  Stream #0:1[0x2]: Audio: aac (LC) (mp4a / 0x6134706D), 44100 Hz, 5.1, fltp, 196 kb/s (default)',
];

const MP4 = [
  "Input #0, mov,mp4,m4a,3gp,3g2,mj2, from 'in-0.mp4':",
  '  Duration: 00:00:02.00, start: 0.000000, bitrate: 293 kb/s',
  '  Stream #0:0[0x1](und): Video: h264 (High) (avc1 / 0x31637661), yuv420p(progressive), 320x240 [SAR 1:1 DAR 4:3], 196 kb/s, 15 fps, 15 tbr, 15360 tbn (default)',
  '    Side data:',
  '      displaymatrix: rotation of 90.00 degrees',
  '  Stream #0:1[0x2](und): Audio: aac (LC) (mp4a / 0x6134706D), 48000 Hz, mono, fltp, 86 kb/s (default)',
];

const GIF = [
  "Input #0, gif, from 'in-0.gif':",
  '  Duration: 00:00:01.00, start: 0.000000, bitrate: 7 kb/s',
  '  Stream #0:0: Video: gif, bgra, 32x24 [SAR 64:64 DAR 4:3], 3.03 fps, 50 tbr, 100 tbn',
];

describe('parseProbe', () => {
  it('reads a WebM, where SAR is its own comma-separated part', () => {
    const info = parseProbe(WEBM);
    expect(info.format).toBe('matroska,webm');
    expect(info.durationSec).toBeCloseTo(2.01);
    expect(info.bitrateKbps).toBe(166);
    expect(info.video).toMatchObject({
      codec: 'vp9',
      profile: 'Profile 0',
      pixFmt: 'yuv420p',
      width: 320,
      height: 240,
      fps: 15,
      bitrateKbps: null,
      rotation: 0,
      sar: [1, 1],
    });
    expect(info.audio).toEqual([
      { codec: 'opus', profile: null, sampleRate: 48000, channels: 'mono', channelCount: 1, bitrateKbps: null },
    ]);
  });

  it('does not mistake a codec tag such as 0x31637661 for a size', () => {
    const v = parseProbe(MP4).video!;
    expect([v.width, v.height]).toEqual([320, 240]);
    expect(v.profile).toBe('High');
    expect(v.bitrateKbps).toBe(196);
  });

  it('turns the display matrix into clockwise degrees as the picture plays', () => {
    // ffmpeg prints the matrix angle counterclockwise: -90 is a phone held upright.
    expect(parseProbe(PHONE_MOV).video!.rotation).toBe(90);
    expect(parseProbe(MP4).video!.rotation).toBe(270);
  });

  it('reads fractional frame rates, 5.1 audio and audio bitrates', () => {
    const info = parseProbe(PHONE_MOV);
    expect(info.video!.fps).toBeCloseTo(29.97);
    expect(info.audio[0]).toMatchObject({ codec: 'aac', profile: 'LC', sampleRate: 44100, channels: '5.1', channelCount: 6, bitrateKbps: 196 });
  });

  it('reads a GIF', () => {
    const info = parseProbe(GIF);
    expect(info.video).toMatchObject({ codec: 'gif', pixFmt: 'bgra', width: 32, height: 24 });
    expect(info.video!.fps).toBeCloseTo(3.03);
    expect(info.audio).toEqual([]);
  });

  it('reports nothing it could not read', () => {
    const info = parseProbe(['in-0.txt: Invalid data found when processing input']);
    expect(info.video).toBeNull();
    expect(info.audio).toEqual([]);
    expect(info.durationSec).toBeNull();
    expect(info.format).toBeNull();
  });

  it('takes N/A durations as unknown', () => {
    expect(parseProbe(['  Duration: N/A, bitrate: N/A']).durationSec).toBeNull();
  });
});

describe('displaySize', () => {
  it('swaps width and height when the picture plays turned a quarter', () => {
    expect(displaySize(parseProbe(PHONE_MOV).video!)).toEqual({ width: 1080, height: 1920 });
    expect(displaySize(parseProbe(WEBM).video!)).toEqual({ width: 320, height: 240 });
  });
});

describe('containerLabel', () => {
  it('names the container the file really is, not ffmpeg demuxer families', () => {
    expect(containerLabel('matroska,webm', 'clip.webm')).toBe('WebM');
    expect(containerLabel('matroska,webm', 'clip.mkv')).toBe('Matroska (MKV)');
    expect(containerLabel('mov,mp4,m4a,3gp,3g2,mj2', 'IMG_0001.MOV')).toBe('QuickTime (MOV)');
    expect(containerLabel('mov,mp4,m4a,3gp,3g2,mj2', 'a.mp4')).toBe('MP4');
    expect(containerLabel('avi', 'a.avi')).toBe('AVI');
    expect(containerLabel(null, 'a.bin')).toBe('Unknown');
  });
});

describe('describeMedia', () => {
  it('writes the rows a person reads', () => {
    const rows = Object.fromEntries(describeMedia(parseProbe(WEBM), 'blur-clip.webm').map((r) => [r.label, r.value]));
    expect(rows).toMatchObject({
      Container: 'WebM',
      Duration: '2.01 s',
      Resolution: '320 × 240',
      'Frame rate': '15 fps',
      'Video codec': 'VP9 (Profile 0)',
      'Pixel format': 'yuv420p',
      Rotation: 'None',
      'Audio codec': 'Opus',
      'Audio channels': 'Mono',
      'Sample rate': '48 kHz',
      'Overall bitrate': '166 kb/s',
    });
  });

  it('says how a rotated clip plays, and formats long durations', () => {
    const rows = Object.fromEntries(describeMedia(parseProbe(PHONE_MOV), 'IMG.MOV').map((r) => [r.label, r.value]));
    expect(rows.Rotation).toBe('90° clockwise, so it plays as 1080 × 1920');
    expect(rows['Audio channels']).toBe('5.1 surround (6 channels)');
    expect(rows['Video codec']).toBe('H.265 / HEVC (Main)');
    expect(rows['Frame rate']).toBe('29.97 fps');
    expect(rows['Video bitrate']).toBe('4,756 kb/s');

    const long = parseProbe(['  Duration: 01:02:03.50, start: 0.000000, bitrate: 900 kb/s']);
    expect(Object.fromEntries(describeMedia(long, 'a.mp4').map((r) => [r.label, r.value])).Duration).toBe('1:02:03.5');
  });

  it('says plainly when there is no sound', () => {
    const rows = Object.fromEntries(describeMedia(parseProbe(WEBM.filter((l) => !l.includes('Audio'))), 'a.webm').map((r) => [r.label, r.value]));
    expect(rows['Audio codec']).toBe('No audio track');
  });
});
