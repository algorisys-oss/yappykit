import { describe, it, expect } from 'vitest';
import { encodeHex, decodeHex } from './hex';
import { DecodeError } from './decode-error';

describe('Hex', () => {
  it('writes each UTF-8 byte as two hex digits, spaced', () => {
    expect(encodeHex('Hi')).toBe('48 69');
    expect(encodeHex('café')).toBe('63 61 66 c3 a9');
    expect(encodeHex('')).toBe('');
  });

  it('can write them run together', () => {
    expect(encodeHex('café', { separator: '' })).toBe('636166c3a9');
  });

  it('reads hex in the shapes people paste it in', () => {
    expect(decodeHex('63 61 66 c3 a9')).toBe('café');
    expect(decodeHex('636166C3A9')).toBe('café');
    expect(decodeHex('0x63 0x61 0x66 0xc3 0xa9')).toBe('café');
    expect(decodeHex('0x63,0x61,0x66,0xC3,0xA9')).toBe('café');
    expect(decodeHex('\\x63\\x61\\x66\\xc3\\xa9')).toBe('café');
    expect(decodeHex('63:61:66\nc3:a9')).toBe('café');
  });

  it('round-trips text', () => {
    for (const s of ['', 'a', '😀 日本', 'tab\there']) expect(decodeHex(encodeHex(s))).toBe(s);
  });

  it('names a character that is not hex', () => {
    expect(() => decodeHex('48 6g')).toThrow(DecodeError);
    expect(() => decodeHex('48 6g')).toThrow(/This is not valid hex: "g" at position 5/);
  });

  it('rejects an odd number of digits', () => {
    expect(() => decodeHex('486')).toThrow(/This is not valid hex: .*3 digits/);
  });

  it('says so when the bytes are not text', () => {
    expect(() => decodeHex('ff d8 ff')).toThrow(/not UTF-8 text/);
  });
});
