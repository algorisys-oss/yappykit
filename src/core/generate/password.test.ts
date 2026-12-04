import { describe, it, expect } from 'vitest';
import { generatePassword, passwordBits, passwordGroups, groupChars, PASSWORD_GOALS } from './password';
import type { RandomBytes } from './random';

/** A byte source that replays a fixed list, so the sampling is checkable by hand. */
const replay = (...bytes: number[]): RandomBytes => {
  let i = 0;
  return (n) => {
    const out = new Uint8Array(n);
    for (let k = 0; k < n; k++) out[k] = bytes[i++ % bytes.length]!;
    return out;
  };
};

describe('passwordGroups', () => {
  it('keeps each chosen set apart, in a stable order', () => {
    expect(passwordGroups({ lower: true, upper: false, digits: true, symbols: false })).toEqual([
      'abcdefghijklmnopqrstuvwxyz',
      '0123456789',
    ]);
  });

  it('drops lookalikes from every set', () => {
    const g = passwordGroups({ lower: true, upper: true, digits: true, symbols: false, noLookalikes: true });
    expect(g.join('')).not.toMatch(/[Il1O0o]/);
    expect(g.map((s) => s.length)).toEqual([24, 24, 8]);
  });
});

describe('generatePassword', () => {
  it('draws without modulo bias: bytes in the uneven tail are thrown away', () => {
    // 10 digits: 256 - 256 % 10 = 250, so bytes 250 to 255 must be redrawn.
    // 255 and 250 are discarded; 13 % 10 = 3 and 7 are used.
    const pw = generatePassword({ length: 2, groups: ['0123456789'], requireEach: false }, replay(255, 250, 13, 7));
    expect(pw).toBe('37');
  });

  it('redraws the whole password until every set appears, so the result stays uniform', () => {
    // Alphabet "ab01" (4 characters, no rejection). First try "aa" has no digit,
    // second try "a1" has both.
    const pw = generatePassword({ length: 2, groups: ['ab', '01'], requireEach: true }, replay(0, 0, 0, 3));
    expect(pw).toBe('a1');
  });

  it('refuses a length too short to hold one of each required set', () => {
    expect(() => generatePassword({ length: 1, groups: ['ab', '01'], requireEach: true })).toThrow(/at least 2/);
  });

  it('refuses an empty choice of characters', () => {
    expect(() => generatePassword({ length: 8, groups: [], requireEach: false })).toThrow(/character/);
  });

  it('uses only the chosen characters with the real source', () => {
    for (let i = 0; i < 50; i++) {
      const pw = generatePassword({ length: 20, groups: passwordGroups(PASSWORD_GOALS.website.sets), requireEach: true });
      expect(pw).toHaveLength(20);
      expect(pw).toMatch(/[a-z]/);
      expect(pw).toMatch(/[A-Z]/);
      expect(pw).toMatch(/[0-9]/);
      expect(pw).toMatch(/[!#$%&*+\-.:=?@^_~]/);
    }
  });

  it('is close to uniform over many draws', () => {
    const counts = new Map<string, number>();
    const pw = generatePassword({ length: 30000, groups: ['abc', 'defg'], requireEach: false });
    for (const c of pw) counts.set(c, (counts.get(c) ?? 0) + 1);
    // 7 characters, about 4,286 each; a biased sampler would be far off.
    for (const n of counts.values()) expect(n).toBeGreaterThan(3900);
    expect(counts.size).toBe(7);
  });
});

describe('passwordBits', () => {
  it('is length times log2 of the alphabet when no set is required', () => {
    expect(passwordBits([26, 26, 10, 16], 20, false)).toBeCloseTo(20 * Math.log2(78), 9);
  });

  it('counts only the passwords that hold every required set', () => {
    // Two sets of one character, length 2: only "ab" and "ba" qualify, so 1 bit.
    expect(passwordBits([1, 1], 2, true)).toBeCloseTo(1, 9);
    // 2 sets of 2, length 3: 4^3 = 64, minus 2^3 with no first set, minus 2^3
    // with no second set = 48 passwords.
    expect(passwordBits([2, 2], 3, true)).toBeCloseTo(Math.log2(48), 9);
  });

  it('loses well under a bit to the requirement at website length', () => {
    const free = passwordBits([26, 26, 10, 16], 20, false);
    const req = passwordBits([26, 26, 10, 16], 20, true);
    expect(free - req).toBeGreaterThan(0);
    expect(free - req).toBeLessThan(1);
  });

  it('is zero when no password can satisfy the rules', () => {
    expect(passwordBits([10, 10], 1, true)).toBe(0);
  });
});

describe('groupChars', () => {
  it('splits a password into blocks for reading aloud or typing', () => {
    expect(groupChars('abcdefghij', 4, '-')).toBe('abcd-efgh-ij');
  });
});
