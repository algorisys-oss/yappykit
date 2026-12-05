import { describe, expect, it } from 'vitest';
import { captionScene, CAPTION_DEFAULTS, type CaptionOptions } from './band';

const measure = (t: string, size: number) => t.length * size * 0.5;
const o = (x: Partial<CaptionOptions>): CaptionOptions => ({ ...CAPTION_DEFAULTS, ...x });

describe('captionScene', () => {
  it('adds a band below the picture sized from its width', () => {
    // 480 wide, medium: 480 / 24 = 20 px text, 15 px padding, 26 px lines.
    const s = captionScene({ width: 480, height: 300 }, 'A quiet morning', o({ place: 'below' }), measure);
    expect(s.size).toBe(20);
    expect(s.lines).toEqual(['A quiet morning']);
    expect([s.width, s.height]).toEqual([480, 300 + 26 + 30]);
    expect(s.ops[0]).toMatchObject({ op: 'image', y: 0 });
    expect(s.ops[1]).toMatchObject({ op: 'rect', y: 300, h: 56 });
    expect(s.ops[2]).toMatchObject({ op: 'text', x: 240, align: 'center' });
  });

  it('puts the band above and moves the picture down', () => {
    const s = captionScene({ width: 480, height: 300 }, 'Hi', o({ place: 'above' }), measure);
    expect(s.ops.find((x) => x.op === 'image')).toMatchObject({ y: 56 });
    expect(s.ops.find((x) => x.op === 'rect')).toMatchObject({ y: 0 });
  });

  it('lays an overlay band over the bottom without growing the picture', () => {
    const s = captionScene({ width: 480, height: 300 }, 'Hi', o({ place: 'overlay' }), measure);
    expect([s.width, s.height]).toEqual([480, 300]);
    expect(s.ops[1]).toMatchObject({ op: 'rect', y: 244, alpha: 0.65 });
  });

  it('wraps a long caption onto more lines and grows the band', () => {
    // 450 px of room at 10 px a letter: 45 letters a line.
    const text = 'The harbour at Kochi just after sunrise, before the fishing boats come in for the day.';
    const s = captionScene({ width: 480, height: 300 }, text, o({ place: 'below' }), measure);
    expect(s.lines.length).toBe(2);
    expect(s.lines.every((l) => measure(l, 20) <= 450)).toBe(true);
    expect(s.height).toBe(300 + 2 * 26 + 30);
  });

  it('keeps small pictures legible and leaves the picture alone with no caption', () => {
    expect(captionScene({ width: 64, height: 48 }, 'Hi', o({}), measure).size).toBe(12);
    const none = captionScene({ width: 64, height: 48 }, '  ', o({}), measure);
    expect([none.width, none.height, none.ops.length]).toEqual([64, 48, 1]);
  });

  it('aligns left from the padding', () => {
    const s = captionScene({ width: 480, height: 300 }, 'Hi', o({ align: 'left' }), measure);
    expect(s.ops[2]).toMatchObject({ x: 15, align: 'left' });
  });
});
