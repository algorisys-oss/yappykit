import { describe, it, expect } from 'vitest';
import { pageList, formatPdfDate, safeFileName, wordStats, countSummary, effectiveVersion, formatBytes, colourVerdict } from './format';

describe('formatPdfDate', () => {
  it('reads a PDF date with and without a zone', () => {
    expect(formatPdfDate('D:20261205043701Z')).toBe('2026-12-05 04:37:01 UTC');
    expect(formatPdfDate("D:20240301120000+05'30'")).toBe('2024-03-01 12:00:00 +05:30');
    expect(formatPdfDate('D:2024')).toBe('2024');
    expect(formatPdfDate('D:202403011200')).toBe('2024-03-01 12:00');
  });

  it('leaves anything else as it was written', () => {
    expect(formatPdfDate('last Tuesday')).toBe('last Tuesday');
  });
});

describe('safeFileName', () => {
  it('keeps only the last part of a path and drops control characters', () => {
    expect(safeFileName('../evil\u0000name.txt')).toBe('evilname.txt');
    expect(safeFileName('C:\\Users\\me\\report.docx')).toBe('report.docx');
  });

  it('never returns an empty or hidden name', () => {
    expect(safeFileName('')).toBe('attachment');
    expect(safeFileName('../..')).toBe('attachment');
    expect(safeFileName('.bashrc')).toBe('bashrc');
  });

  it('caps the length but keeps the extension', () => {
    const n = safeFileName('a'.repeat(300) + '.pdf');
    expect(n.length).toBeLessThanOrEqual(120);
    expect(n.endsWith('.pdf')).toBe(true);
  });
});

describe('wordStats', () => {
  it('counts words over every page and lists the pages without text', () => {
    const page = 'Page 1\nThe quick brown fox jumps over the lazy dog.\nSecond line of text on this page.';
    const s = wordStats([page, page.replace('1', '2'), '', page.replace('1', '4')]);
    expect(s.words).toBe(54);
    expect(s.pages).toBe(4);
    expect(s.emptyPages).toEqual([3]);
    expect(s.perPage.map((p) => p.words)).toEqual([18, 18, 0, 18]);
  });

  it('treats whitespace-only pages as empty', () => {
    expect(wordStats([' \n ']).emptyPages).toEqual([1]);
  });
});

describe('countSummary', () => {
  it('adds pages and the sheets each document needs on its own', () => {
    expect(countSummary([3, 4, 1])).toEqual({ files: 3, pages: 8, singleSidedSheets: 8, doubleSidedSheets: 2 + 2 + 1 });
    expect(countSummary([])).toEqual({ files: 0, pages: 0, singleSidedSheets: 0, doubleSidedSheets: 0 });
  });
});

describe('effectiveVersion', () => {
  it('takes the later of the header and the catalog', () => {
    expect(effectiveVersion('1.4', '1.7')).toBe('1.7');
    expect(effectiveVersion('1.7', '1.4')).toBe('1.7');
    expect(effectiveVersion('1.7', null)).toBe('1.7');
    expect(effectiveVersion(null, null)).toBeNull();
    expect(effectiveVersion('2.0', '1.7')).toBe('2.0');
  });
});

describe('formatBytes', () => {
  it('uses the unit a person would', () => {
    expect(formatBytes(900)).toBe('900 B');
    expect(formatBytes(1536)).toBe('1.5 KB');
    expect(formatBytes(5 * 1024 * 1024)).toBe('5.0 MB');
  });
});

describe('colourVerdict', () => {
  const sp = (model: string) => ({ family: '', label: model, model }) as never;
  it('says CMYK only when nothing on any page or image is RGB', () => {
    expect(colourVerdict([[sp('cmyk'), sp('gray')], []])).toBe('cmyk');
    expect(colourVerdict([[sp('cmyk')], [sp('rgb')]])).toBe('mixed');
    expect(colourVerdict([[sp('rgb')]])).toBe('rgb');
    expect(colourVerdict([[sp('gray')]])).toBe('gray');
    expect(colourVerdict([[], []])).toBe('none');
    expect(colourVerdict([[sp('cmyk'), sp('spot')]])).toBe('cmyk');
  });
});

describe('pageList', () => {
  it('joins runs of pages into ranges', () => {
    expect(pageList([1, 2, 4])).toBe('1, 2, 4');
    expect(pageList([1, 2, 3, 4, 7, 9, 10, 11])).toBe('1-4, 7, 9-11');
    expect(pageList([])).toBe('');
  });
});
