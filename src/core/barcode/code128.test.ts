import { describe, it, expect } from 'vitest';
import { PATTERNS, encodeCode128, CODE128_MAX } from './code128';

describe('PATTERNS', () => {
  it('has 107 distinct symbols of 11 modules (stop: 13), bars even and spaces odd', () => {
    expect(PATTERNS.length).toBe(107);
    expect(new Set(PATTERNS).size).toBe(107);
    PATTERNS.forEach((p, v) => {
      const w = [...p].map(Number);
      expect(w.reduce((a, b) => a + b, 0)).toBe(v === 106 ? 13 : 11);
      const bars = w.filter((_, i) => i % 2 === 0).reduce((a, b) => a + b, 0);
      const spaces = w.filter((_, i) => i % 2 === 1).reduce((a, b) => a + b, 0);
      expect(bars % 2).toBe(0);
      expect(spaces % 2).toBe(1);
    });
  });

  it('matches the reference widths for space, the start codes and stop', () => {
    expect(PATTERNS[0]).toBe('212222');
    expect(PATTERNS[103]).toBe('211412');
    expect(PATTERNS[104]).toBe('211214');
    expect(PATTERNS[105]).toBe('211232');
    expect(PATTERNS[106]).toBe('2331112');
  });
});

describe('encodeCode128', () => {
  it('encodes text in code set B with the weighted mod-103 check', () => {
    // Start B 104, P=48 J=42 J=42 1=17 2=18 3=19 C=35:
    // 104 + 48*1 + 42*2 + 42*3 + 17*4 + 18*5 + 19*6 + 35*7 = 879, and 879 mod 103 = 55.
    const c = encodeCode128('PJJ123C');
    expect(c.values).toEqual([104, 48, 42, 42, 17, 18, 19, 35, 55, 106]);
    expect(c.sets).toEqual(['B']);
  });

  it('packs an even run of digits two to a symbol in code set C', () => {
    // Start C 105, 12, 34, 56: 105 + 12 + 34*2 + 56*3 = 353, mod 103 = 44.
    const c = encodeCode128('123456');
    expect(c.values).toEqual([105, 12, 34, 56, 44, 106]);
    expect(c.sets).toEqual(['C']);
  });

  it('switches to C for a long run of digits after text, and back to B', () => {
    const c = encodeCode128('AB123456CD');
    // Start B, A, B, CODE C (99), 12, 34, 56, CODE B (100), C, D, check, stop
    expect(c.values.slice(0, -2)).toEqual([104, 33, 34, 99, 12, 34, 56, 100, 35, 36]);
    expect(c.sets).toEqual(['B', 'C', 'B']);
  });

  it('keeps an odd leading digit in B so the rest pairs up', () => {
    const c = encodeCode128('X12345');
    // B: X, 1, then C: 23, 45
    expect(c.values.slice(0, -2)).toEqual([104, 56, 17, 99, 23, 45]);
  });

  it('stays in B for short digit runs where switching would cost more', () => {
    expect(encodeCode128('A12B').sets).toEqual(['B']);
  });

  it('turns the symbols into bars and spaces, starting and ending with a bar', () => {
    const c = encodeCode128('A');
    // Start B + A + check + stop: 11 * 3 + 13 modules.
    expect(c.modules.length).toBe(46);
    expect(c.modules.startsWith('11010010000')).toBe(true); // 211214
    expect(c.modules.endsWith('1100011101011')).toBe(true); // 2331112
  });

  it('refuses characters outside printable ASCII and over-long text', () => {
    expect(() => encodeCode128('')).toThrow(/Type/);
    expect(() => encodeCode128('café')).toThrow(/é/);
    expect(() => encodeCode128('tab\there')).toThrow(/tab/);
    expect(() => encodeCode128('x'.repeat(CODE128_MAX + 1))).toThrow(/characters/);
  });
});
