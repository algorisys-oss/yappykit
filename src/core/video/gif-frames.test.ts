import { describe, expect, it } from 'vitest';
import { buildGifFramesArgs, frameStartTimes, gifFrameName } from './gif-frames';

describe('buildGifFramesArgs', () => {
  it('writes every decoded frame once, none dropped or repeated to fit a frame rate', () => {
    expect(buildGifFramesArgs('in-0.gif')).toEqual(['-i', 'in-0.gif', '-fps_mode', 'passthrough', 'out-frame-%03d.png']);
  });

  it('widens the number for GIFs past 999 frames, so the names still sort', () => {
    expect(buildGifFramesArgs('in-0.gif', 1200)).toContain('out-frame-%04d.png');
  });
});

describe('gifFrameName', () => {
  it('keeps the GIF name and pads the number to sort in order', () => {
    expect(gifFrameName('cat.gif', 0, 3)).toBe('cat-frame-1.png');
    expect(gifFrameName('cat.gif', 4, 12)).toBe('cat-frame-05.png');
    expect(gifFrameName('party.GIF', 99, 120)).toBe('party-frame-100.png');
  });
});

describe('frameStartTimes', () => {
  it('adds the delays up, so each frame says when it appears', () => {
    expect(frameStartTimes([0.1, 0.25, 0.5])).toEqual([0, 0.1, 0.35]);
  });
});
