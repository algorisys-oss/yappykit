import { describe, expect, it } from 'vitest';
import { buildResizeArgs, pictureSize, resizeTo } from './resize';

const hd = { width: 1920, height: 1080 };
const portrait = { width: 1080, height: 1920 };

describe('pictureSize', () => {
  it('is the size the picture plays at: square pixels, rotation applied', () => {
    expect(pictureSize({ width: 1920, height: 1080, sar: [1, 1], rotation: 90 })).toEqual({ width: 1080, height: 1920 });
    // Anamorphic DVD: 720 stored pixels shown 32:27 wide.
    expect(pictureSize({ width: 720, height: 480, sar: [32, 27], rotation: 0 })).toEqual({ width: 853, height: 480 });
    expect(pictureSize({ width: 320, height: 240, sar: null, rotation: 0 })).toEqual({ width: 320, height: 240 });
  });
});

describe('resizeTo', () => {
  it('treats 720p as the short side, so an upright clip stays upright', () => {
    expect(resizeTo(hd, { kind: 'p', lines: 720 })).toEqual({ width: 1280, height: 720 });
    expect(resizeTo(portrait, { kind: 'p', lines: 720 })).toEqual({ width: 720, height: 1280 });
    expect(resizeTo(hd, { kind: 'p', lines: 480 })).toEqual({ width: 854, height: 480 });
  });

  it('keeps both sides even, which H.264 in yuv420p needs', () => {
    expect(resizeTo({ width: 1000, height: 562 }, { kind: 'half' })).toEqual({ width: 500, height: 282 });
    expect(resizeTo({ width: 333, height: 241 }, { kind: 'width', width: 201 })).toEqual({ width: 202, height: 146 });
  });

  it('halves', () => {
    expect(resizeTo({ width: 320, height: 240 }, { kind: 'half' })).toEqual({ width: 160, height: 120 });
  });

  it('never enlarges, and says so with null', () => {
    expect(resizeTo({ width: 1280, height: 720 }, { kind: 'p', lines: 1080 })).toBeNull();
    expect(resizeTo({ width: 1280, height: 720 }, { kind: 'p', lines: 720 })).toBeNull();
    expect(resizeTo({ width: 320, height: 240 }, { kind: 'width', width: 640 })).toBeNull();
    expect(resizeTo({ width: 320, height: 240 }, { kind: 'width', width: 0 })).toBeNull();
    expect(resizeTo({ width: 2, height: 2 }, { kind: 'half' })).toBeNull();
  });
});

describe('buildResizeArgs', () => {
  it('scales to the exact even size with square pixels, then encodes H.264', () => {
    const args = buildResizeArgs({ input: 'in-0.webm', output: 'out-video.mp4', size: { width: 160, height: 120 }, hasAudio: true });
    expect(args.slice(0, 4)).toEqual(['-i', 'in-0.webm', '-vf', 'scale=160:120:flags=lanczos,setsar=1']);
    expect(args).toEqual(expect.arrayContaining(['-map', '0:a:0', 'libx264', 'aac']));
  });
});
