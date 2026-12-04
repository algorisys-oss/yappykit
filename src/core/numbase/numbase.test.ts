import { describe, it, expect } from 'vitest';
import { parseInBase, formatInBase, groupDigits, bitLength } from './numbase';

describe('reading a number in a base', () => {
  it('reads the common bases', () => {
    expect(parseInBase('ff', 16)).toBe(255n);
    expect(parseInBase('FF', 16)).toBe(255n);
    expect(parseInBase('11111111', 2)).toBe(255n);
    expect(parseInBase('377', 8)).toBe(255n);
    expect(parseInBase('255', 10)).toBe(255n);
    expect(parseInBase('73', 36)).toBe(255n);
  });

  it('accepts prefixes that agree with the base, separators and a minus', () => {
    expect(parseInBase('0xFF', 16)).toBe(255n);
    expect(parseInBase('0b1111_1111', 2)).toBe(255n);
    expect(parseInBase('0o377', 8)).toBe(255n);
    expect(parseInBase('1 000 000', 10)).toBe(1_000_000n);
    expect(parseInBase('-ff', 16)).toBe(-255n);
    expect(parseInBase('  -0x10  ', 16)).toBe(-16n);
  });

  it('handles numbers far past 2^53 exactly', () => {
    expect(parseInBase('ffffffffffffffffffffffffffffffff', 16)).toBe(2n ** 128n - 1n);
    expect(parseInBase('18446744073709551616', 10)).toBe(2n ** 64n);
  });

  it('names the first digit the base does not have, and where it is', () => {
    expect(() => parseInBase('1021', 2)).toThrow(/"2" at position 3 is not a digit in base 2/);
    expect(() => parseInBase('12g4', 16)).toThrow(/"g" at position 3/);
    expect(() => parseInBase('0xZZ', 16)).toThrow(/"Z" at position 3/);
  });

  it('says so when there is nothing to read', () => {
    expect(() => parseInBase('-', 10)).toThrow(/no digits/);
    expect(() => parseInBase('0x', 16)).toThrow(/no digits/);
  });

  it('refuses a base outside 2 to 36', () => {
    expect(() => parseInBase('1', 1)).toThrow(/2 to 36/);
    expect(() => parseInBase('1', 37)).toThrow(/2 to 36/);
  });
});

describe('writing a number in a base', () => {
  it('writes lower-case digits, with a minus for negatives', () => {
    expect(formatInBase(255n, 16)).toBe('ff');
    expect(formatInBase(255n, 2)).toBe('11111111');
    expect(formatInBase(-255n, 8)).toBe('-377');
    expect(formatInBase(0n, 2)).toBe('0');
    expect(formatInBase(35n, 36)).toBe('z');
  });

  it('round-trips a big number through every base', () => {
    const n = 123456789012345678901234567890n;
    for (let b = 2; b <= 36; b++) expect(parseInBase(formatInBase(n, b), b)).toBe(n);
  });
});

describe('grouping digits for reading', () => {
  it('groups from the right, keeping the sign outside', () => {
    expect(groupDigits('11111111', 4)).toBe('1111 1111');
    expect(groupDigits('101', 4)).toBe('101');
    expect(groupDigits('-1000000', 3)).toBe('-1 000 000');
  });
});

describe('counting bits', () => {
  it('counts the bits the magnitude needs', () => {
    expect(bitLength(0n)).toBe(1);
    expect(bitLength(255n)).toBe(8);
    expect(bitLength(256n)).toBe(9);
    expect(bitLength(-255n)).toBe(8);
  });
});
