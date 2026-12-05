import { describe, expect, it } from 'vitest';
import { buildRotateArgs, canRotateLosslessly, isNoChange, previewTransform, rotateFilters, rotationTag, rotatedSize } from './rotate';

const none = { turn: 0, flipH: false, flipV: false } as const;

describe('rotationTag', () => {
  it('writes the counterclockwise angle ffmpeg 5.1 turns the rotate tag into', () => {
    // Measured on this build: rotate=90 plays a quarter turn counterclockwise.
    expect(rotationTag(0, 90)).toBe(270);
    expect(rotationTag(0, 270)).toBe(90);
    expect(rotationTag(0, 180)).toBe(180);
  });

  it('adds the turn to the rotation the file already plays with', () => {
    // A phone clip already turned 90° clockwise, turned another 90°, plays upside down.
    expect(rotationTag(90, 90)).toBe(180);
    // A clip that plays turned 270°, turned 90° more, needs no flag at all.
    expect(rotationTag(270, 90)).toBe(0);
  });
});

describe('canRotateLosslessly', () => {
  it('only for MP4 and MOV, and only for a turn', () => {
    expect(canRotateLosslessly('clip.mp4', { ...none, turn: 90 })).toBe(true);
    expect(canRotateLosslessly('IMG_1.MOV', { ...none, turn: 180 })).toBe(true);
    expect(canRotateLosslessly('clip.webm', { ...none, turn: 90 })).toBe(false);
    expect(canRotateLosslessly('clip.mp4', { turn: 90, flipH: true, flipV: false })).toBe(false);
  });
});

describe('rotateFilters', () => {
  it('turns, then mirrors the turned picture', () => {
    expect(rotateFilters({ ...none, turn: 90 })).toEqual(['transpose=clock']);
    expect(rotateFilters({ ...none, turn: 270 })).toEqual(['transpose=cclock']);
    expect(rotateFilters({ ...none, turn: 180 })).toEqual(['hflip', 'vflip']);
    expect(rotateFilters({ turn: 90, flipH: true, flipV: false })).toEqual(['transpose=clock', 'hflip']);
    expect(rotateFilters({ turn: 0, flipH: false, flipV: true })).toEqual(['vflip']);
  });
});

describe('isNoChange', () => {
  it('spots a choice that changes nothing, including two flips that make a half turn', () => {
    expect(isNoChange(none)).toBe(true);
    expect(isNoChange({ turn: 180, flipH: true, flipV: true })).toBe(true);
    expect(isNoChange({ ...none, turn: 90 })).toBe(false);
  });
});

describe('rotatedSize', () => {
  it('swaps sides for a quarter turn', () => {
    expect(rotatedSize({ width: 320, height: 240 }, 90)).toEqual({ width: 240, height: 320 });
    expect(rotatedSize({ width: 320, height: 240 }, 180)).toEqual({ width: 320, height: 240 });
  });
});

describe('previewTransform', () => {
  it('matches the filters: CSS applies the right-most function first', () => {
    expect(previewTransform({ turn: 90, flipH: true, flipV: false })).toBe('scale(-1, 1) rotate(90deg)');
    expect(previewTransform(none)).toBe('none');
  });
});

describe('buildRotateArgs', () => {
  it('copies every stream and sets the flag, losslessly', () => {
    expect(
      buildRotateArgs({ way: 'lossless', choice: { ...none, turn: 90 }, sourceRotation: 0, hasAudio: true, input: 'in-0.mp4', output: 'out-video.mp4' }),
    ).toEqual([
      '-i', 'in-0.mp4', '-map', '0:v:0', '-map', '0:a?', '-c', 'copy', '-metadata:s:v:0', 'rotate=270', '-movflags', '+faststart', 'out-video.mp4',
    ]);
  });

  it('re-encodes the turned picture to H.264, keeping dimensions even', () => {
    const args = buildRotateArgs({ way: 'encode', choice: { turn: 270, flipH: false, flipV: true }, sourceRotation: 0, hasAudio: false, input: 'in-0.webm', output: 'out-video.mp4' });
    expect(args.slice(0, 4)).toEqual(['-i', 'in-0.webm', '-vf', 'transpose=cclock,vflip,pad=ceil(iw/2)*2:ceil(ih/2)*2']);
    expect(args).toContain('libx264');
    expect(args).toContain('-an');
    expect(args).not.toContain('0:a:0');
  });
});
