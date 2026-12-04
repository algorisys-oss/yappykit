import { describe, it, expect } from 'vitest';
import { gs1CheckDigit, readRetailCode, retailModules, RETAIL } from './ean';

describe('gs1CheckDigit', () => {
  it('computes the mod-10 check digit with weights 3 and 1 from the right', () => {
    expect(gs1CheckDigit('400638133393')).toBe(1); // EAN-13 4006381333931
    expect(gs1CheckDigit('9638507')).toBe(4); // EAN-8 96385074
    expect(gs1CheckDigit('03600029145')).toBe(2); // UPC-A 036000291452
    expect(gs1CheckDigit('590123412345')).toBe(7); // EAN-13 5901234123457
  });
});

describe('readRetailCode', () => {
  it('adds the check digit when it is missing', () => {
    expect(readRetailCode('400638133393', 'ean13')).toEqual({ digits: '4006381333931', check: 1, added: true });
    expect(readRetailCode('9638507', 'ean8')).toEqual({ digits: '96385074', check: 4, added: true });
    expect(readRetailCode('03600029145', 'upca')).toEqual({ digits: '036000291452', check: 2, added: true });
  });

  it('accepts a correct full number, with spaces or hyphens', () => {
    expect(readRetailCode('4 006381 333931', 'ean13')).toEqual({ digits: '4006381333931', check: 1, added: false });
    expect(readRetailCode('0-36000-29145-2', 'upca')).toEqual({ digits: '036000291452', check: 2, added: false });
  });

  it('says what the check digit should be when it is wrong', () => {
    expect(() => readRetailCode('4006381333932', 'ean13')).toThrow(/should be 1/);
  });

  it('refuses letters and wrong lengths in words', () => {
    expect(() => readRetailCode('40063813339A', 'ean13')).toThrow(/digits/);
    expect(() => readRetailCode('12345', 'ean13')).toThrow(/12 or 13/);
    expect(() => readRetailCode('', 'ean8')).toThrow(/7 or 8/);
  });
});

describe('retailModules', () => {
  it('lays out EAN-13 as 95 modules with guards and the parity set by the first digit', () => {
    const m = retailModules('4006381333931', 'ean13');
    expect(m.length).toBe(95);
    expect(m.slice(0, 3)).toBe('101');
    expect(m.slice(45, 50)).toBe('01010');
    expect(m.slice(92)).toBe('101');
    // First digit 4 means L G L L G G for the left six: 0 is L, the next 0 is G.
    expect(m.slice(3, 10)).toBe('0001101'); // 0 in L
    expect(m.slice(10, 17)).toBe('0100111'); // 0 in G
    expect(m.slice(17, 24)).toBe('0101111'); // 6 in L
    // Right half uses R: the final 1 is 1100110.
    expect(m.slice(85, 92)).toBe('1100110');
  });

  it('lays out EAN-8 as 67 modules, all L on the left', () => {
    const m = retailModules('96385074', 'ean8');
    expect(m.length).toBe(67);
    expect(m.slice(3, 10)).toBe('0001011'); // 9 in L
    expect(m.slice(31, 36)).toBe('01010');
    expect(m.slice(36, 43)).toBe('1001110'); // 5 in R
  });

  it('lays out UPC-A as 95 modules, the same bars as EAN-13 with a leading 0', () => {
    expect(retailModules('036000291452', 'upca')).toBe(retailModules('0036000291452', 'ean13'));
  });

  it('describes each kind', () => {
    expect(RETAIL.ean13.length).toBe(13);
    expect(RETAIL.ean8.length).toBe(8);
    expect(RETAIL.upca.length).toBe(12);
  });
});
