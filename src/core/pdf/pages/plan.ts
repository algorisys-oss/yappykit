/**
 * Page operations as plans: which pages of which file, in what order, turned
 * how far. Pure, so every tool's arithmetic is tested without a PDF in sight;
 * ./build turns a plan into a document.
 *
 * Page numbers are 1-based throughout, because that is what the visitor sees
 * and types. Only ./build converts to pdf-lib's 0-based indices.
 */
import { parsePageRanges, type RangeError } from '../split';

export type Turn = 0 | 90 | 180 | 270;

/** One output page copied from page `page` of source `doc`, turned clockwise by `turn`. */
export interface PageStep {
  doc: number;
  page: number;
  turn?: Turn;
}

/** An empty page the size of the given source page, as a back for a sheet that has none. */
export interface BlankStep {
  blankLike: { doc: number; page: number };
}

export type Step = PageStep | BlankStep;

export interface Selection {
  /** Sorted, each page once. */
  pages: number[];
  error: RangeError | null;
}

/**
 * The box under the thumbnails, read as a set of pages.
 *
 * Unlike the splitter, order and repeats mean nothing here: clicking page 7
 * and then page 2 chooses the same two pages as clicking them the other way
 * round. An empty box is simply nothing chosen yet.
 */
export function readSelection(spec: string, pageCount: number): Selection {
  const parsed = parsePageRanges(spec, pageCount);
  if (parsed.error === 'empty') return { pages: [], error: null };
  if (parsed.error) return { pages: [], error: parsed.error };
  return { pages: [...new Set(parsed.pages)].sort((a, b) => a - b), error: null };
}

/** Pages back into the box: `1-3, 7, 10-12`. A pair stays a pair; a span starts at three. */
export function formatPages(pages: readonly number[]): string {
  const sorted = [...new Set(pages)].sort((a, b) => a - b);
  const parts: string[] = [];
  for (let i = 0; i < sorted.length; ) {
    let j = i;
    while (j + 1 < sorted.length && sorted[j + 1] === sorted[j]! + 1) j++;
    if (j - i >= 2) parts.push(`${sorted[i]}-${sorted[j]}`);
    else for (let k = i; k <= j; k++) parts.push(String(sorted[k]));
    i = j + 1;
  }
  return parts.join(', ');
}

/** A click on a thumbnail. */
export function togglePage(pages: readonly number[], n: number): number[] {
  return pages.includes(n) ? pages.filter((p) => p !== n) : [...pages, n].sort((a, b) => a - b);
}

const range = (from: number, to: number) => Array.from({ length: Math.max(0, to - from + 1) }, (_, i) => from + i);
const page = (n: number, doc = 0): PageStep => ({ doc, page: n });

export function planDelete(pageCount: number, chosen: readonly number[]): Step[] {
  const drop = new Set(chosen);
  return range(1, pageCount).filter((n) => !drop.has(n)).map((n) => page(n));
}

export function planKeep(chosen: readonly number[]): Step[] {
  return [...new Set(chosen)].sort((a, b) => a - b).map((n) => page(n));
}

export interface OddEvenOptions {
  /** Even pages last to first, for a printer that stacks its output the other way up. */
  reverse?: boolean;
  /**
   * With an odd page count the last sheet has no back. A blank stands in for
   * it, so the even stack has as many sheets as the odd one and the two line up
   * when the paper goes back in.
   */
  padBlank?: boolean;
}

export function planOddEven(pageCount: number, which: 'odd' | 'even', options: OddEvenOptions = {}): Step[] {
  const first = which === 'odd' ? 1 : 2;
  const steps: Step[] = [];
  for (let n = first; n <= pageCount; n += 2) steps.push(page(n));
  if (which === 'odd') return steps;
  if (options.padBlank && pageCount % 2 === 1) steps.push({ blankLike: { doc: 0, page: pageCount } });
  return options.reverse ? steps.reverse() : steps;
}

export function planRotate(pageCount: number, chosen: readonly number[], turn: Turn): Step[] {
  const turned = new Set(chosen);
  return range(1, pageCount).map((n) => (turned.has(n) ? { doc: 0, page: n, turn } : page(n)));
}

export function planReverse(pageCount: number): Step[] {
  return range(1, pageCount).reverse().map((n) => page(n));
}

/** Each chosen page `copies` times in a row, where it already sits. The original is one of the copies. */
export function planDuplicate(pageCount: number, chosen: readonly number[], copies: number): Step[] {
  const repeat = new Set(chosen);
  return range(1, pageCount).flatMap((n) => Array.from({ length: repeat.has(n) ? copies : 1 }, () => page(n)));
}

/**
 * Fronts and backs into one document: A1, B1, A2, B2 and so on.
 *
 * `reverseB` is for the usual simplex-scanner routine, where the stack is
 * turned over to scan the backs and so they come out last page first. When
 * the files differ in length, what is left of the longer one goes at the end.
 */
export function planInterleave(countA: number, countB: number, reverseB: boolean): Step[] {
  const a = range(1, countA);
  const b = reverseB ? range(1, countB).reverse() : range(1, countB);
  const steps: Step[] = [];
  for (let i = 0; i < Math.max(a.length, b.length); i++) {
    if (i < a.length) steps.push(page(a[i]!, 0));
    if (i < b.length) steps.push(page(b[i]!, 1));
  }
  return steps;
}

/** `report.pdf` and `pdf-rotate` make `report-pdf-rotate.pdf`. */
export function outputName(sourceName: string, suffix: string): string {
  return `${sourceName.replace(/\.pdf$/i, '')}-${suffix}.pdf`;
}
