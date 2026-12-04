import { describe, it, expect } from 'vitest';
import { generatePin, pinPatterns, pinBits } from './pin';
import type { RandomBytes } from './random';

const replay = (...bytes: number[]): RandomBytes => {
  let i = 0;
  return (n) => {
    const out = new Uint8Array(n);
    for (let k = 0; k < n; k++) out[k] = bytes[i++ % bytes.length]!;
    return out;
  };
};

describe('generatePin', () => {
  it('draws each digit without modulo bias', () => {
    // 250 to 255 are redrawn; 9 % 10 = 9, 21 % 10 = 1, 100 % 10 = 0, 44 % 10 = 4.
    expect(generatePin(4, replay(9, 252, 21, 100, 255, 44))).toBe('9104');
  });

  it('keeps leading zeros', () => {
    expect(generatePin(4, replay(0, 0, 7, 0))).toBe('0070');
  });

  it('makes only digits, at the length asked', () => {
    for (let i = 0; i < 100; i++) expect(generatePin(6)).toMatch(/^\d{6}$/);
  });

  it('refuses a length outside 3 to 12', () => {
    expect(() => generatePin(2)).toThrow();
    expect(() => generatePin(13)).toThrow();
  });
});

describe('pinBits', () => {
  it('is digits × log2(10)', () => {
    expect(pinBits(4)).toBeCloseTo(13.29, 2);
  });
});

describe('pinPatterns', () => {
  const kinds = (p: string) => pinPatterns(p).map((x) => x.kind);

  it('finds one digit repeated', () => {
    expect(kinds('7777')).toContain('repeated');
  });

  it('finds runs up and down', () => {
    expect(kinds('3456')).toContain('sequence');
    expect(kinds('987654')).toContain('sequence');
    expect(kinds('1357')).not.toContain('sequence');
  });

  it('finds a short block repeated', () => {
    expect(kinds('1212')).toContain('pattern');
    expect(kinds('123123')).toContain('pattern');
    expect(kinds('1231')).not.toContain('pattern');
  });

  it('finds the PINs people choose most', () => {
    expect(kinds('1004')).toContain('common');
    expect(kinds('6969')).toContain('common');
  });

  it('finds years and dates in a 4-digit PIN', () => {
    expect(kinds('1987')).toContain('year');
    expect(kinds('2031')).not.toContain('year');
    expect(kinds('0214')).toContain('date');
    expect(kinds('3112')).toContain('date');
    expect(kinds('3199')).not.toContain('date');
  });

  it('says nothing about an ordinary PIN', () => {
    expect(pinPatterns('5830')).toEqual([]);
    expect(pinPatterns('582947')).toEqual([]);
  });
});
