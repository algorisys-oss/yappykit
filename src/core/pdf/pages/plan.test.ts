import { describe, it, expect } from 'vitest';
import {
  readSelection,
  formatPages,
  togglePage,
  planDelete,
  planKeep,
  planOddEven,
  planRotate,
  planReverse,
  planDuplicate,
  planInterleave,
  outputName,
} from './plan';

describe('readSelection', () => {
  it('reads the ranges a print dialog takes, open end included', () => {
    expect(readSelection('1-3, 7, 10-', 12)).toEqual({ pages: [1, 2, 3, 7, 10, 11, 12], error: null });
  });

  it('is a set of pages: sorted, each page once', () => {
    expect(readSelection('7, 1-3, 2', 10).pages).toEqual([1, 2, 3, 7]);
    expect(readSelection('3-1', 10).pages).toEqual([1, 2, 3]);
  });

  it('treats an empty box as nothing chosen yet, not as a mistake', () => {
    expect(readSelection('', 5)).toEqual({ pages: [], error: null });
    expect(readSelection('  ', 5)).toEqual({ pages: [], error: null });
  });

  it('passes on the mistakes the splitter already names', () => {
    expect(readSelection('6', 5)).toEqual({ pages: [], error: 'outOfRange' });
    expect(readSelection('1..3', 5)).toEqual({ pages: [], error: 'syntax' });
  });
});

describe('formatPages', () => {
  it('writes runs as spans and single pages alone', () => {
    expect(formatPages([1, 2, 3, 7, 10, 11, 12])).toBe('1-3, 7, 10-12');
  });

  it('keeps a pair as a pair rather than a span', () => {
    expect(formatPages([4, 5])).toBe('4, 5');
  });

  it('sorts and de-duplicates what it is given', () => {
    expect(formatPages([9, 2, 1, 2])).toBe('1, 2, 9');
  });

  it('writes nothing for nothing', () => {
    expect(formatPages([])).toBe('');
  });

  it('reads back to the same pages', () => {
    const pages = [1, 3, 4, 5, 8, 9, 20];
    expect(readSelection(formatPages(pages), 20).pages).toEqual(pages);
  });
});

describe('togglePage', () => {
  it('adds a page in order and removes it again', () => {
    expect(togglePage([1, 5], 3)).toEqual([1, 3, 5]);
    expect(togglePage([1, 3, 5], 3)).toEqual([1, 5]);
  });
});

const pagesOf = (steps: ReturnType<typeof planKeep>) =>
  steps.map((s) => ('blankLike' in s ? 'blank' : s.page));

describe('planDelete', () => {
  it('keeps every page that was not chosen, in order', () => {
    expect(pagesOf(planDelete(6, [2, 5]))).toEqual([1, 3, 4, 6]);
  });
  it('keeps nothing when every page is chosen; the page refuses that before it runs', () => {
    expect(planDelete(3, [1, 2, 3])).toEqual([]);
  });
});

describe('planKeep', () => {
  it('keeps only the chosen pages, in document order', () => {
    expect(planKeep([7, 2, 3])).toEqual([
      { doc: 0, page: 2 },
      { doc: 0, page: 3 },
      { doc: 0, page: 7 },
    ]);
  });
});

describe('planOddEven', () => {
  it('takes the odd pages and the even pages', () => {
    expect(pagesOf(planOddEven(6, 'odd'))).toEqual([1, 3, 5]);
    expect(pagesOf(planOddEven(6, 'even'))).toEqual([2, 4, 6]);
  });

  it('reverses the even pages for a printer that stacks them the other way', () => {
    expect(pagesOf(planOddEven(6, 'even', { reverse: true }))).toEqual([6, 4, 2]);
  });

  it('gives the last odd page a blank back, so both stacks have the same number of sheets', () => {
    expect(planOddEven(5, 'even', { padBlank: true })).toEqual([
      { doc: 0, page: 2 },
      { doc: 0, page: 4 },
      { blankLike: { doc: 0, page: 5 } },
    ]);
  });

  it('puts that blank first when the even pages are reversed, as it backs the last sheet', () => {
    expect(pagesOf(planOddEven(5, 'even', { padBlank: true, reverse: true }))).toEqual(['blank', 4, 2]);
  });

  it('adds no blank when the count is already even, or to the odd stack', () => {
    expect(pagesOf(planOddEven(4, 'even', { padBlank: true }))).toEqual([2, 4]);
    expect(pagesOf(planOddEven(5, 'odd', { padBlank: true, reverse: true }))).toEqual([1, 3, 5]);
  });

  it('has no even pages in a one-page document', () => {
    expect(planOddEven(1, 'even')).toEqual([]);
  });
});

describe('planRotate', () => {
  it('turns the chosen pages and leaves the rest alone', () => {
    expect(planRotate(3, [2], 90)).toEqual([
      { doc: 0, page: 1 },
      { doc: 0, page: 2, turn: 90 },
      { doc: 0, page: 3 },
    ]);
  });
});

describe('planReverse', () => {
  it('runs the pages last to first', () => {
    expect(pagesOf(planReverse(4))).toEqual([4, 3, 2, 1]);
  });
});

describe('planDuplicate', () => {
  it('repeats each chosen page in place, the original counting as one copy', () => {
    expect(pagesOf(planDuplicate(3, [1], 3))).toEqual([1, 1, 1, 2, 3]);
    expect(pagesOf(planDuplicate(3, [1, 3], 2))).toEqual([1, 1, 2, 3, 3]);
  });

  it('leaves the document as it is at one copy', () => {
    expect(pagesOf(planDuplicate(3, [2], 1))).toEqual([1, 2, 3]);
  });
});

describe('planInterleave', () => {
  const label = (steps: ReturnType<typeof planInterleave>) =>
    steps.map((s) => ('blankLike' in s ? 'blank' : `${'AB'[s.doc]}${s.page}`));

  it('alternates the two files, first page of the first file first', () => {
    expect(label(planInterleave(3, 3, false))).toEqual(['A1', 'B1', 'A2', 'B2', 'A3', 'B3']);
  });

  it('reads the second file backwards when the backs were scanned last page first', () => {
    expect(label(planInterleave(3, 3, true))).toEqual(['A1', 'B3', 'A2', 'B2', 'A3', 'B1']);
  });

  it('puts the pages left over from the longer file at the end', () => {
    expect(label(planInterleave(3, 1, false))).toEqual(['A1', 'B1', 'A2', 'A3']);
    expect(label(planInterleave(1, 3, false))).toEqual(['A1', 'B1', 'B2', 'B3']);
  });
});

describe('outputName', () => {
  it('names the file after the tool, without doubling the extension', () => {
    expect(outputName('sample-4p.pdf', 'pdf-delete-pages')).toBe('sample-4p-pdf-delete-pages.pdf');
    expect(outputName('REPORT.PDF', 'odd')).toBe('REPORT-odd.pdf');
  });
});
