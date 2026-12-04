/**
 * Sentences as a reader sees them. analyzeText's count splits at every full
 * stop before a space, which is enough for a word counter's side figure but
 * wrong for a page whose one number is the sentence count: "Dr. Patel met
 * J. K. Rowling." is one sentence, not four. This keeps that rule and adds the
 * two exceptions that cover most English prose: a title or an initial before
 * the stop, and a next word that starts in lower case.
 */
import { words } from './analyze';

// A run of terminators, with any closing quotes or brackets, before a space or the end.
const END = /[.!?…]+['"”’)\]]*(?=\s|$)/gu;

// Words that take a full stop and are almost always followed by a name or more of the sentence.
const ABBREVIATIONS = new Set(['mr', 'mrs', 'ms', 'dr', 'prof', 'sr', 'jr', 'st', 'vs', 'e.g', 'i.e', 'fig']);

function continues(before: string, mark: string, after: string): boolean {
  if (mark === '.') {
    const token = (/(\S+)$/.exec(before)?.[1] ?? '').replace(/^[^\p{L}\p{N}]+/u, '');
    if (ABBREVIATIONS.has(token.toLowerCase()) || /^\p{Lu}$/u.test(token)) return true;
  }
  const next = /^\s*(\S)/u.exec(after)?.[1];
  return next !== undefined && /\p{Ll}/u.test(next);
}

export function splitSentences(text: string): string[] {
  const out: string[] = [];
  let start = 0;
  for (const m of text.matchAll(END)) {
    const end = m.index + m[0].length;
    // Only the word before the stop matters, so look at a short tail: slicing
    // back to the sentence start would make a long run-on sentence quadratic.
    if (continues(text.slice(Math.max(start, m.index - 32), m.index), m[0], text.slice(end, end + 8))) continue;
    out.push(text.slice(start, end).trim());
    start = end;
  }
  out.push(text.slice(start).trim());
  return out.filter((s) => /[\p{L}\p{N}]/u.test(s));
}

export interface SentenceInfo {
  text: string;
  words: number;
}

export interface SentenceStats {
  count: number;
  averageWords: number;
  longest: SentenceInfo | null;
  /** Sentences with more words than the limit; n is the sentence's place in the text, from 1. */
  long: (SentenceInfo & { n: number })[];
}

export function sentenceStats(text: string, longOver: number): SentenceStats {
  const list = splitSentences(text).map((s) => ({ text: s, words: words(s).length }));
  let longest: SentenceInfo | null = null;
  let total = 0;
  for (const s of list) {
    total += s.words;
    if (!longest || s.words > longest.words) longest = s;
  }
  return {
    count: list.length,
    averageWords: list.length ? total / list.length : 0,
    longest,
    long: list.flatMap((s, i) => (s.words > longOver ? [{ n: i + 1, ...s }] : [])),
  };
}
