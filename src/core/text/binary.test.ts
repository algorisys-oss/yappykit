import { describe, expect, it } from 'vitest';
import { decodeBinary, decodeOctal, encodeBinary, encodeOctal, MAX_BYTE_TEXT_CHARS } from './binary';

describe('encodeBinary', () => {
  it('writes each UTF-8 byte as 8 bits, space separated', () => {
    expect(encodeBinary('Hi')).toBe('01001000 01101001');
  });
  it('spends more than one byte on a character outside ASCII', () => {
    expect(encodeBinary('é')).toBe('11000011 10101001');
  });
  it('joins with no separator when asked', () => {
    expect(encodeBinary('Hi', { separator: '' })).toBe('0100100001101001');
  });
  it('refuses text past the cap rather than freezing the page', () => {
    expect(() => encodeBinary('a'.repeat(MAX_BYTE_TEXT_CHARS + 1))).toThrow(/up to/);
  });
});

describe('decodeBinary', () => {
  it('reads space-separated groups', () => {
    expect(decodeBinary('01001000 01101001')).toBe('Hi');
  });
  it('reads one unbroken run of bits in groups of 8', () => {
    expect(decodeBinary('0100100001101001')).toBe('Hi');
  });
  it('reads groups split by commas or line breaks, and short groups', () => {
    expect(decodeBinary('1001000,\n1101001')).toBe('Hi');
  });
  it('rebuilds multi-byte characters', () => {
    expect(decodeBinary('11000011 10101001')).toBe('é');
  });
  it('names a character that is not a bit', () => {
    expect(() => decodeBinary('0100 2001')).toThrow(/"2" at position 6/);
  });
  it('rejects a group longer than a byte', () => {
    expect(() => decodeBinary('101010101 0')).toThrow(/9 bits/);
  });
  it('rejects an unbroken run that is not a whole number of bytes', () => {
    expect(() => decodeBinary('0100100')).toThrow(/7 bits/);
  });
  it('says so when the bytes are not text', () => {
    expect(() => decodeBinary('11111111')).toThrow(/not UTF-8/);
  });
});

describe('encodeOctal and decodeOctal', () => {
  it('writes each byte as three octal digits', () => {
    expect(encodeOctal('Hi')).toBe('110 151');
    expect(encodeOctal('é')).toBe('303 251');
  });
  it('round-trips', () => {
    expect(decodeOctal(encodeOctal('Grüße 👋'))).toBe('Grüße 👋');
  });
  it('reads an unbroken run in groups of three, and short groups', () => {
    expect(decodeOctal('110151')).toBe('Hi');
    expect(decodeOctal('110 151 12')).toBe('Hi\n');
  });
  it('rejects a group above 377, the largest byte', () => {
    expect(() => decodeOctal('400')).toThrow(/400 is more than 377/);
  });
  it('names a digit that is not octal', () => {
    expect(() => decodeOctal('118')).toThrow(/"8" at position 3/);
  });
});
