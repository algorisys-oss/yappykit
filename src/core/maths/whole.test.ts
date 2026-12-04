import { describe, it, expect } from 'vitest';
import { readWhole, readWholeList, MAX_DIGITS } from './whole';

describe('reading whole numbers with a size cap', () => {
  it('reads one whole number like parseBigInt', () => {
    expect(readWhole(' -1,024 ', 'the dividend')).toBe(-1024n);
    expect(() => readWhole('2.5', 'the divisor')).toThrow('the divisor must be a whole number.');
  });
  it('refuses numbers longer than the cap', () => {
    expect(readWhole('9'.repeat(MAX_DIGITS), 'x')).toBe(10n ** BigInt(MAX_DIGITS) - 1n);
    expect(() => readWhole('9'.repeat(MAX_DIGITS + 1), 'the dividend')).toThrow(/up to 10,000 digits/);
  });
  it('reads a list split on commas, spaces, semicolons and lines', () => {
    expect(readWholeList('12, 18;24\n-30')).toEqual([12n, 18n, 24n, -30n]);
    expect(readWholeList('1,000 2,500')).toEqual([1000n, 2500n]);
  });
  it('names the item it cannot read', () => {
    expect(() => readWholeList('4 6 x')).toThrow('"x" is not a whole number (item 3).');
    expect(() => readWholeList('4 6.5')).toThrow('"6.5" is not a whole number (item 2).');
  });
  it('caps the list text too', () => {
    expect(() => readWholeList('1 '.repeat(6_000))).toThrow(/up to 10,000 characters/);
  });
});
