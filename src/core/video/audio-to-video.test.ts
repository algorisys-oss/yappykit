import { describe, expect, it } from 'vitest';
import { audioToVideoArgs, coverRect, VIDEO_SHAPES } from './audio-to-video';

describe('coverRect', () => {
  it('fits a wide image inside a square frame, centred', () => {
    expect(coverRect(2000, 1000, 1080, 1080, 'contain')).toEqual({ x: 0, y: 270, width: 1080, height: 540 });
  });
  it('fills the frame and crops the overflow when covering', () => {
    expect(coverRect(2000, 1000, 1080, 1080, 'cover')).toEqual({ x: -540, y: 0, width: 2160, height: 1080 });
  });
});

describe('audioToVideoArgs', () => {
  it('loops the still for exactly the audio length and encodes H.264 + AAC', () => {
    const a = audioToVideoArgs({ image: 'in-0.png', audio: 'in-1.mp3', duration: 185.4 });
    expect(a.slice(0, 6)).toEqual(['-loop', '1', '-framerate', '2', '-i', 'in-0.png']);
    expect(a).toEqual(expect.arrayContaining(['-c:v', 'libx264', '-tune', 'stillimage', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-t', '185.4']));
    expect(a.at(-1)).toBe('out-video.mp4');
  });
  it('has square, landscape and portrait shapes with even sides', () => {
    for (const s of VIDEO_SHAPES) {
      expect(s.width % 2).toBe(0);
      expect(s.height % 2).toBe(0);
    }
  });
});
