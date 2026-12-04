/**
 * The averages behind "how hard is this to read", without a score that only
 * pretends to know. Flesch-style formulas need syllable counts, and English
 * syllables cannot be counted by rule, so every web tool's Flesch score is a
 * guess on top of a formula. LIX needs only words, sentences and words longer
 * than six letters, all of which can be counted exactly, so it is the one
 * score given here.
 */
import { words } from './analyze';
import { splitSentences } from './sentences';
import { splitParagraphs } from './paragraphs';

export interface TextProfile {
  words: number;
  uniqueWords: number;
  /** Unique words over all words, from 0 to 1. Falls as any text gets longer. */
  variety: number;
  /** Letters and digits per word; apostrophes and hyphens are not counted. */
  averageWordLength: number;
  averageSentenceWords: number;
  averageParagraphWords: number;
  /** Words of more than six letters, as LIX counts them. */
  longWords: number;
  lix: number | null;
  longestWord: string | null;
}

export function textProfile(text: string): TextProfile {
  const list = words(text);
  const sentences = splitSentences(text).length;
  const paragraphs = splitParagraphs(text, 'blank-line').length;
  const unique = new Set(list.map((w) => w.toLowerCase().replace(/’/g, "'")));
  let letters = 0;
  let longWords = 0;
  let longestWord: string | null = null;
  let longestLength = 0;
  for (const w of list) {
    const length = [...w.replace(/['’-]/g, '')].length;
    letters += length;
    if (length > 6) longWords++;
    if (length > longestLength) {
      longestLength = length;
      longestWord = w;
    }
  }
  const n = list.length;
  return {
    words: n,
    uniqueWords: unique.size,
    variety: n ? unique.size / n : 0,
    averageWordLength: n ? letters / n : 0,
    averageSentenceWords: sentences ? n / sentences : 0,
    averageParagraphWords: paragraphs ? n / paragraphs : 0,
    longWords,
    lix: n && sentences ? Math.round(n / sentences + (100 * longWords) / n) : null,
    longestWord,
  };
}

/** Björnsson's bands for LIX, as they are usually quoted. */
export function lixBand(lix: number): string {
  if (lix < 30) return 'very easy';
  if (lix < 40) return 'easy';
  if (lix < 50) return 'medium';
  if (lix < 60) return 'hard';
  return 'very hard';
}
