/**
 * Lines the way an editor numbers them. That differs from `wc -l`, which
 * counts line breaks: a file whose last line has no break after it has one
 * more line than breaks, so both numbers are reported.
 *
 * Lengths are in code points, so an emoji is one and a tab is one, which is
 * how most editors number columns.
 */

export interface LineStats {
  lines: number;
  blank: number;
  nonBlank: number;
  lineBreaks: number;
  endsWithBreak: boolean;
  /** The first of the longest lines, numbered from 1. */
  longest: { line: number; length: number } | null;
  /** Mean length of the lines that have something on them. */
  averageLength: number;
  /** Numbers of the lines longer than the width, when one was given. */
  over: number[];
}

export function lineStats(text: string, width?: number): LineStats {
  const lineBreaks = (text.match(/\r\n|\n|\r/g) ?? []).length;
  const endsWithBreak = /(\r\n|\n|\r)$/.test(text);
  // Same splitting as analyzeText: a final break does not open another line.
  const list = text === '' ? [] : text.replace(/(\r\n|\n|\r)$/, '').split(/\r\n|\n|\r/);
  let blank = 0;
  let filledLength = 0;
  let longest: LineStats['longest'] = null;
  const over: number[] = [];
  list.forEach((line, i) => {
    const length = [...line].length;
    if (/\S/.test(line)) filledLength += length;
    else blank++;
    if (!longest || length > longest.length) longest = { line: i + 1, length };
    if (width !== undefined && length > width) over.push(i + 1);
  });
  const nonBlank = list.length - blank;
  return {
    lines: list.length,
    blank,
    nonBlank,
    lineBreaks,
    endsWithBreak,
    longest,
    averageLength: nonBlank ? filledLength / nonBlank : 0,
    over,
  };
}
