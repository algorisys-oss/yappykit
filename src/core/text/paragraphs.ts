/**
 * Paragraphs, by either of the two conventions text arrives in. Typed or
 * Markdown text separates paragraphs with a blank line. Text copied out of a
 * word processor or an email often has a single line break between them, and
 * read by the blank-line rule it is one paragraph however long it is.
 */
import { words } from './analyze';
import { splitSentences } from './sentences';

export type ParagraphMode = 'blank-line' | 'line-break';

export function splitParagraphs(text: string, mode: ParagraphMode): string[] {
  // The blank-line pattern is analyzeText's, so the two counts agree.
  const parts = mode === 'blank-line' ? text.split(/(?:\r\n|\n|\r)[ \t]*(?:\r\n|\n|\r)/) : text.split(/\r\n|\n|\r/);
  return parts.map((p) => p.trim()).filter((p) => p !== '');
}

export interface ParagraphInfo {
  /** Place in the text, from 1. */
  n: number;
  text: string;
  words: number;
  sentences: number;
}

export interface ParagraphStats {
  count: number;
  averageWords: number;
  longest: { n: number; words: number } | null;
  list: ParagraphInfo[];
}

export function paragraphStats(text: string, mode: ParagraphMode): ParagraphStats {
  const list = splitParagraphs(text, mode).map((p, i) => ({
    n: i + 1,
    text: p,
    words: words(p).length,
    sentences: splitSentences(p).length,
  }));
  let longest: ParagraphStats['longest'] = null;
  let total = 0;
  for (const p of list) {
    total += p.words;
    if (!longest || p.words > longest.words) longest = { n: p.n, words: p.words };
  }
  return { count: list.length, averageWords: list.length ? total / list.length : 0, longest, list };
}
