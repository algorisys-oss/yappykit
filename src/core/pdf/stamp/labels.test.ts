import { describe, it, expect } from 'vitest';
import {
  numberLabel,
  numbering,
  batesLabel,
  batesLabels,
  fillTokens,
  formatStampDate,
  DATE_FORMATS,
} from './labels';

describe('numberLabel', () => {
  it('writes each of the four formats', () => {
    expect(numberLabel('plain', 1, 4)).toBe('1');
    expect(numberLabel('page-of', 1, 4)).toBe('Page 1 of 4');
    expect(numberLabel('slash', 1, 4)).toBe('1 / 4');
    expect(numberLabel('dashes', 1, 4)).toBe('- 1 -');
  });
});

describe('numbering', () => {
  it('numbers every page from 1 by default', () => {
    expect(numbering(4, { start: 1, skipFirst: false })).toEqual({ numbers: [1, 2, 3, 4], total: 4 });
  });

  it('starts from the chosen number, and the total counts up with it', () => {
    expect(numbering(3, { start: 10, skipFirst: false })).toEqual({ numbers: [10, 11, 12], total: 12 });
  });

  it('leaves a cover unnumbered and starts the count on the next page', () => {
    expect(numbering(4, { start: 1, skipFirst: true })).toEqual({ numbers: [null, 1, 2, 3], total: 3 });
  });

  it('copes with a one-page document whose only page is the cover', () => {
    expect(numbering(1, { start: 1, skipFirst: true })).toEqual({ numbers: [null], total: 0 });
  });
});

describe('batesLabel', () => {
  it('zero-pads the number between the prefix and the suffix', () => {
    expect(batesLabel({ prefix: 'ABC', digits: 6, suffix: '' }, 1)).toBe('ABC000001');
    expect(batesLabel({ prefix: 'SMITH-', digits: 4, suffix: '-CONF' }, 37)).toBe('SMITH-0037-CONF');
  });

  it('lets a number outgrow its padding rather than cut digits off', () => {
    expect(batesLabel({ prefix: 'X', digits: 3, suffix: '' }, 12345)).toBe('X12345');
  });
});

describe('batesLabels', () => {
  it('gives one number per page, counting on from the start', () => {
    expect(batesLabels(3, { prefix: 'ABC', digits: 6, suffix: '', start: 99 })).toEqual(['ABC000099', 'ABC000100', 'ABC000101']);
  });
});

describe('fillTokens', () => {
  const values = { page: 2, pages: 4, date: '5 December 2026', title: 'Sample Report' };

  it('replaces each token', () => {
    expect(fillTokens('{title} - page {page} of {pages}', values)).toBe('Sample Report - page 2 of 4');
    expect(fillTokens('Printed {date}', values)).toBe('Printed 5 December 2026');
  });

  it('ignores case and stray spaces inside the braces', () => {
    expect(fillTokens('{ Page }/{PAGES}', values)).toBe('2/4');
  });

  it('leaves an unknown token as typed, so a typo shows on the preview', () => {
    expect(fillTokens('{author}', values)).toBe('{author}');
  });
});

describe('formatStampDate', () => {
  const d = { year: 2026, month: 3, day: 7 };
  it('writes every offered format', () => {
    expect(formatStampDate(d, 'iso')).toBe('2026-03-07');
    expect(formatStampDate(d, 'day-month')).toBe('7 March 2026');
    expect(formatStampDate(d, 'month-day')).toBe('March 7, 2026');
    expect(formatStampDate(d, 'dmy')).toBe('07/03/2026');
    expect(formatStampDate(d, 'mdy')).toBe('03/07/2026');
    expect(formatStampDate(d, 'dmy-dots')).toBe('07.03.2026');
  });

  it('has a label with a worked example for every format', () => {
    for (const f of DATE_FORMATS) expect(f.label).toContain(formatStampDate({ year: 2026, month: 12, day: 5 }, f.value));
  });
});
