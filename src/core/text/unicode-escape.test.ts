import { describe, it, expect } from 'vitest';
import { encodeUnicodeEscapes, decodeUnicodeEscapes } from './unicode-escape';
import { DecodeError } from './decode-error';

describe('Unicode escapes', () => {
  it('escapes everything outside ASCII as \\uXXXX', () => {
    expect(encodeUnicodeEscapes('café')).toBe('caf\\u00e9');
    expect(encodeUnicodeEscapes('日本')).toBe('\\u65e5\\u672c');
  });

  it('writes a character beyond U+FFFF as \\u{...} by default', () => {
    expect(encodeUnicodeEscapes('😀')).toBe('\\u{1f600}');
  });

  it('can write it as a surrogate pair, for JSON and Java', () => {
    expect(encodeUnicodeEscapes('😀', { astral: 'pair' })).toBe('\\ud83d\\ude00');
  });

  it('escapes a backslash, so the result decodes back to what went in', () => {
    expect(encodeUnicodeEscapes('a\\u0041')).toBe('a\\\\u0041');
    expect(decodeUnicodeEscapes('a\\\\u0041')).toBe('a\\u0041');
  });

  it('decodes \\u, \\u{...}, surrogate pairs and the common JS escapes', () => {
    expect(decodeUnicodeEscapes('caf\\u00E9 \\u{1F600} \\uD83D\\uDE00')).toBe('café 😀 😀');
    expect(decodeUnicodeEscapes('\\x41\\n\\t\\"\\\'')).toBe('A\n\t"\'');
  });

  it('leaves an escape it does not know as it is', () => {
    expect(decodeUnicodeEscapes('C:\\path')).toBe('C:\\path');
  });

  it('round-trips text', () => {
    for (const s of ['', 'plain', 'café 😀 日本', 'back\\slash']) {
      expect(decodeUnicodeEscapes(encodeUnicodeEscapes(s))).toBe(s);
      expect(decodeUnicodeEscapes(encodeUnicodeEscapes(s, { astral: 'pair' }))).toBe(s);
    }
  });

  it('names a malformed escape', () => {
    expect(() => decodeUnicodeEscapes('ab\\u12G4')).toThrow(DecodeError);
    expect(() => decodeUnicodeEscapes('ab\\u12G4')).toThrow(
      /This is not a valid Unicode escape: "\\u12G4" at position 3/,
    );
    expect(() => decodeUnicodeEscapes('\\u{110000}')).toThrow(/"\\u\{110000\}"/);
    expect(() => decodeUnicodeEscapes('\\u{1F600')).toThrow(/"\\u\{1F600"/);
  });

  it('names half a surrogate pair', () => {
    expect(() => decodeUnicodeEscapes('x\\uD83D y')).toThrow(/"\\uD83D" at position 2 is half of a pair/);
  });
});
