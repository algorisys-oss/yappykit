import { describe, expect, it } from 'vitest';
import { livePhotoMp4Args, livePhotoGifArgs, GIF_WIDTHS } from './live-photo';

describe('livePhotoMp4Args', () => {
  it('plays once with its sound, as H.264 that every browser plays', () => {
    const a = livePhotoMp4Args('in-0.mov', 'once');
    expect(a).toEqual(expect.arrayContaining(['-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-movflags', '+faststart']));
    expect(a.at(-1)).toBe('out-live.mp4');
  });
  it('loops three times by reading the input three times', () => {
    const a = livePhotoMp4Args('in-0.mov', 'loop');
    expect(a.slice(0, 4)).toEqual(['-stream_loop', '2', '-i', 'in-0.mov']);
  });
  it('bounces forward then back, without sound', () => {
    const a = livePhotoMp4Args('in-0.mov', 'bounce');
    expect(a[a.indexOf('-filter_complex') + 1]).toContain('reverse');
    expect(a).toContain('-an');
  });
});

describe('livePhotoGifArgs', () => {
  it('builds a palette for the clip and loops forever', () => {
    const a = livePhotoGifArgs('in-0.mov', 'once', 480);
    const fc = a[a.indexOf('-filter_complex') + 1]!;
    expect(fc).toContain('scale=480:-2');
    expect(fc).toContain('palettegen');
    expect(a).toEqual(expect.arrayContaining(['-loop', '0']));
    expect(a.at(-1)).toBe('out-live.gif');
  });
  it('offers no repeat, since a GIF loops by itself', async () => {
    const { GIF_MOTIONS } = await import('./live-photo');
    expect(GIF_MOTIONS.map((m) => m.value)).toEqual(['once', 'bounce']);
  });
  it('offers widths named for where the GIF goes', () => {
    expect(GIF_WIDTHS.map((w) => w.width)).toEqual([320, 480, 720]);
  });
});

describe('liveBlocked and outputSeconds', () => {
  it('lets a Live Photo through and sends a long clip elsewhere', async () => {
    const { liveBlocked, outputSeconds } = await import('./live-photo');
    expect(liveBlocked(3, true)).toBeUndefined();
    expect(liveBlocked(40, true)).toMatch(/longer than a Live Photo/);
    expect(liveBlocked(3, false)).toMatch(/no video/);
    expect(outputSeconds(3, 'loop')).toBe(9);
    expect(outputSeconds(3, 'bounce')).toBe(6);
  });
});
