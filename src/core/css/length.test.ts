import { describe, it, expect } from 'vitest';
import { convertLength, cssNumber, parseLength, remTable } from './length';

describe('parseLength', () => {
  it('reads a number with its unit', () => {
    expect(parseLength('18px')).toEqual({ value: 18, unit: 'px' });
    expect(parseLength(' 1.125 rem ')).toEqual({ value: 1.125, unit: 'rem' });
    expect(parseLength('2EM')).toEqual({ value: 2, unit: 'em' });
    expect(parseLength('-4px')).toEqual({ value: -4, unit: 'px' });
  });

  it('takes a bare number as pixels', () => {
    expect(parseLength('24')).toEqual({ value: 24, unit: 'px' });
  });

  it('is null for an empty box', () => {
    expect(parseLength('   ')).toBeNull();
  });

  it('rejects other units and junk with a message', () => {
    expect(() => parseLength('50vw')).toThrow('Use px, rem or em');
    expect(() => parseLength('abc')).toThrow('not a size');
  });

  it('accepts the units a caller allows', () => {
    expect(parseLength('50vw', ['px', 'vw'])).toEqual({ value: 50, unit: 'vw' });
    expect(parseLength('50', ['vw', 'px'])).toEqual({ value: 50, unit: 'vw' });
  });
});

describe('convertLength', () => {
  it('converts pixels to rem and em', () => {
    expect(convertLength({ value: 18, unit: 'px' }, 16)).toEqual({ px: 18, rem: 1.125, em: 1.125 });
  });

  it('measures em against the parent size, not the root', () => {
    expect(convertLength({ value: 18, unit: 'px' }, 16, 20).em).toBe(0.9);
    expect(convertLength({ value: 1.5, unit: 'em' }, 16, 20).px).toBe(30);
  });

  it('follows a changed root size', () => {
    expect(convertLength({ value: 1.5, unit: 'rem' }, 10)).toEqual({ px: 15, rem: 1.5, em: 1.5 });
  });

  it('refuses a root size of zero', () => {
    expect(() => convertLength({ value: 1, unit: 'rem' }, 0)).toThrow('more than zero');
  });
});

describe('cssNumber', () => {
  it('writes at most four decimals with no grouping or trailing zeros', () => {
    expect(cssNumber(1.125)).toBe('1.125');
    expect(cssNumber(1 / 3)).toBe('0.3333');
    expect(cssNumber(2)).toBe('2');
    expect(cssNumber(-0)).toBe('0');
    expect(cssNumber(1200)).toBe('1200');
    expect(cssNumber(-0.00001)).toBe('0');
    expect(cssNumber(14.34254, 2)).toBe('14.34');
  });
});

describe('remTable', () => {
  it('lists common pixel sizes in rem', () => {
    const rows = remTable(16);
    expect(rows[0]).toEqual({ px: 10, rem: 0.625 });
    expect(rows.find((r) => r.px === 24)).toEqual({ px: 24, rem: 1.5 });
  });
});
