import { describe, it, expect } from 'vitest';
import {
  NANOID_ALPHABET,
  buildAlphabet,
  entropyBits,
  idsBeforeCollision,
  nanoid,
  roughCount,
  secret,
} from './ids';
import type { RandomBytes } from './random';

const replay = (...bytes: number[]): RandomBytes => {
  let i = 0;
  return (n) => Uint8Array.from({ length: n }, () => bytes[i++ % bytes.length]!);
};

describe('nanoid', () => {
  it('uses the 64-character URL-safe alphabet and 21 characters by default', () => {
    expect(NANOID_ALPHABET).toHaveLength(64);
    const id = nanoid();
    expect(id).toMatch(/^[A-Za-z0-9_-]{21}$/);
  });

  it('maps each draw onto the alphabet', () => {
    // 64 divides 256, so a byte maps straight through: 0 → first, 63 → last.
    expect(nanoid(3, NANOID_ALPHABET, replay(0, 63, 64))).toBe(`${NANOID_ALPHABET[0]}${NANOID_ALPHABET[63]}${NANOID_ALPHABET[0]}`);
  });

  it('takes a custom alphabet and length', () => {
    expect(nanoid(10, '0123456789')).toMatch(/^\d{10}$/);
  });
});

describe('entropy and collisions', () => {
  it('counts bits per character as log2 of the alphabet size', () => {
    expect(entropyBits(64, 21)).toBe(126);
    expect(entropyBits(16, 32)).toBe(128);
    expect(entropyBits(10, 6)).toBeCloseTo(19.93, 2);
  });

  it('estimates how many IDs until a 1% chance of any two matching', () => {
    // Birthday bound: n ≈ sqrt(2 · 2^bits · ln(1/(1-p))). For 32 bits that is about 9,300.
    expect(idsBeforeCollision(32, 0.01)).toBeGreaterThan(9200);
    expect(idsBeforeCollision(32, 0.01)).toBeLessThan(9400);
    // A 122-bit random UUID: about 3.3e17 for a 1% chance.
    expect(idsBeforeCollision(122, 0.01)).toBeGreaterThan(3.2e17);
    expect(idsBeforeCollision(122, 0.01)).toBeLessThan(3.4e17);
  });
});

describe('roughCount', () => {
  it('reads like a person would say it', () => {
    expect(roughCount(9301.4)).toBe('9,301');
    expect(roughCount(3_300_000)).toBe('3.3 million');
    expect(roughCount(2.71e9)).toBe('2.7 billion');
    expect(roughCount(3.27e17)).toBe('3.3 × 10^17');
  });
});

describe('buildAlphabet', () => {
  it('joins the chosen sets in a fixed order', () => {
    expect(buildAlphabet({ lower: false, upper: false, digits: true, symbols: false })).toBe('0123456789');
    expect(buildAlphabet({ lower: true, upper: true, digits: true, symbols: false })).toHaveLength(62);
  });

  it('drops characters that are easy to misread when asked', () => {
    const a = buildAlphabet({ lower: true, upper: true, digits: true, symbols: false, noLookalikes: true });
    for (const c of 'Il1O0o') expect(a).not.toContain(c);
  });

  it('adds extra characters once each and removes excluded ones', () => {
    const a = buildAlphabet({ lower: false, upper: false, digits: true, symbols: false, extra: 'ab1a', exclude: '9' });
    expect(a).toBe('012345678ab');
  });
});

describe('secret', () => {
  it('writes N random bytes as hex, Base64 or Base64url', () => {
    const bytes = replay(0xfb, 0xff, 0x00);
    expect(secret(3, 'hex', bytes)).toBe('fbff00');
    expect(secret(3, 'base64', bytes)).toBe('+/8A');
    expect(secret(3, 'base64url', bytes)).toBe('-_8A');
  });

  it('gives 32 bytes as 64 hex characters, the size most secrets ask for', () => {
    expect(secret(32, 'hex')).toMatch(/^[0-9a-f]{64}$/);
  });
});
