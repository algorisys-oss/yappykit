import { describe, expect, it } from 'vitest';
import { buildCropArgs, cropPixels } from './crop';

const frame = { width: 320, height: 240 };

describe('cropPixels', () => {
  it('turns a dragged fraction into even pixels inside the frame', () => {
    expect(cropPixels(frame, { x: 0.25, y: 0.25, w: 0.5, h: 0.5 })).toEqual({ x: 80, y: 60, w: 160, h: 120 });
    // 0.333 of 320 is 106.6: start and size both rounded down to even.
    expect(cropPixels(frame, { x: 0.333, y: 0.1, w: 0.333, h: 0.333 })).toEqual({ x: 106, y: 24, w: 106, h: 78 });
  });

  it('never runs past the right or bottom edge', () => {
    const r = cropPixels({ width: 321, height: 241 }, { x: 0.9, y: 0.9, w: 0.1, h: 0.1 });
    expect(r.x + r.w).toBeLessThanOrEqual(321);
    expect(r.y + r.h).toBeLessThanOrEqual(241);
    expect(r.w % 2).toBe(0);
    expect(r.h % 2).toBe(0);
  });

  it('keeps at least 2 by 2 pixels', () => {
    expect(cropPixels(frame, { x: 0.5, y: 0.5, w: 0.001, h: 0.001 })).toMatchObject({ w: 2, h: 2 });
  });
});

describe('buildCropArgs', () => {
  it('crops and encodes H.264, keeping the sound', () => {
    const args = buildCropArgs({ input: 'in-0.webm', output: 'out-video.mp4', rect: { x: 80, y: 60, w: 160, h: 120 }, hasAudio: true });
    expect(args.slice(0, 4)).toEqual(['-i', 'in-0.webm', '-vf', 'crop=160:120:80:60']);
    expect(args).toEqual(expect.arrayContaining(['0:a:0', 'libx264', 'aac']));
  });

  it('maps no sound for a silent clip', () => {
    const args = buildCropArgs({ input: 'in-0.webm', output: 'out-video.mp4', rect: { x: 0, y: 0, w: 2, h: 2 }, hasAudio: false });
    expect(args).not.toContain('0:a:0');
    expect(args).toContain('-an');
  });
});
