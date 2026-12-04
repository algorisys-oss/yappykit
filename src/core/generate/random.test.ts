import { describe, it, expect } from 'vitest';
import { randomBelow, randomString, type RandomBytes } from './random';

/** A byte source that replays a fixed list, so the sampling is checkable by hand. */
const replay = (...bytes: number[]): RandomBytes => {
  let i = 0;
  return (n) => {
    const out = new Uint8Array(n);
    for (let k = 0; k < n; k++) out[k] = bytes[i++ % bytes.length]!;
    return out;
  };
};

describe('randomBelow', () => {
  it('maps bytes straight through when the range divides 256', () => {
    expect(randomBelow(16, replay(0x2f))).toBe(15);
    expect(randomBelow(64, replay(65))).toBe(1);
  });

  it('throws away bytes that would make low values more likely', () => {
    // 256 = 3 * 85 + 1: byte 255 is the one leftover and must be redrawn.
    expect(randomBelow(3, replay(255, 4))).toBe(1);
    // 62 characters: 248 and above are discarded (256 - 256 % 62 = 248).
    expect(randomBelow(62, replay(250, 249, 248, 63))).toBe(1);
  });

  it('handles ranges wider than one byte', () => {
    // Two bytes, big-endian: 0x0102 = 258, below 1000.
    expect(randomBelow(1000, replay(0x01, 0x02))).toBe(258);
  });

  it('is uniform enough over many draws with the real source', () => {
    const counts = new Array(10).fill(0);
    for (let i = 0; i < 20000; i++) counts[randomBelow(10)]++;
    for (const c of counts) expect(c).toBeGreaterThan(1700);
  });

  it('rejects a range it cannot draw from', () => {
    expect(() => randomBelow(0)).toThrow();
    expect(() => randomBelow(1.5)).toThrow();
  });
});

describe('randomString', () => {
  it('draws each character from the alphabet', () => {
    expect(randomString(4, 'ab', replay(0, 1, 1, 0))).toBe('abba');
  });

  it('counts the alphabet by character, so emoji are one choice each', () => {
    const s = randomString(50, '😀😎');
    expect([...s].length).toBe(50);
    expect([...s].every((c) => c === '😀' || c === '😎')).toBe(true);
  });

  it('refuses an empty alphabet', () => {
    expect(() => randomString(3, '')).toThrow(/at least one character/);
  });
});
