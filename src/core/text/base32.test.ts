import { describe, it, expect } from 'vitest';
import { encodeBase32, decodeBase32 } from './base32';
import { DecodeError } from './decode-error';

// RFC 4648, section 10.
const VECTORS: [string, string][] = [
  ['', ''],
  ['f', 'MY======'],
  ['fo', 'MZXQ===='],
  ['foo', 'MZXW6==='],
  ['foob', 'MZXW6YQ='],
  ['fooba', 'MZXW6YTB'],
  ['foobar', 'MZXW6YTBOI======'],
];

describe('Base32', () => {
  it('matches the RFC 4648 test vectors', () => {
    for (const [plain, coded] of VECTORS) {
      expect(encodeBase32(plain), plain).toBe(coded);
      expect(decodeBase32(coded), coded).toBe(plain);
    }
  });

  it('encodes text as UTF-8', () => {
    expect(encodeBase32('café')).toBe('MNQWNQ5J');
    expect(decodeBase32('MNQWNQ5J')).toBe('café');
  });

  it('accepts lower case, spaces and missing padding', () => {
    expect(decodeBase32('mzxw 6ytb oi')).toBe('foobar');
  });

  it('round-trips text', () => {
    for (const s of ['a', '😀', 'line\nbreak']) expect(decodeBase32(encodeBase32(s))).toBe(s);
  });

  it('names a character outside the alphabet', () => {
    // 0, 1, 8 and 9 are left out of Base32 because they look like O, I, B and g.
    expect(() => decodeBase32('MZXW1===')).toThrow(DecodeError);
    expect(() => decodeBase32('MZXW1===')).toThrow(/This is not valid Base32: "1" at position 5/);
  });

  it('rejects a length no Base32 can have', () => {
    expect(() => decodeBase32('MZX')).toThrow(/This is not valid Base32: .*3 characters/);
  });

  it('says so when the bytes are not text', () => {
    expect(() => decodeBase32('77MP6===')).toThrow(/not UTF-8 text/);
  });
});
