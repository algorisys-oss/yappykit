/**
 * Counting a text the way a person would: characters as they are seen (an
 * emoji family is one), words that keep "don't" and "3.14" whole, sentences,
 * paragraphs, lines, and the time it takes to read or say it.
 */

/** Average silent reading speed for adult non-fiction (Brysbaert, 2019). */
export const READING_WPM = 238;
/** A comfortable presenting pace; audiobooks and talks sit around 150 to 160. */
export const SPEAKING_WPM = 150;

// Letters, marks and digits, joined by an apostrophe or hyphen, or by a point
// or comma only between digits, so "1,000" is one word and "cat,dog" two.
const WORD = /[\p{L}\p{M}\p{N}]+(?:(?:['’-]|(?<=\p{N})[.,](?=\p{N}))[\p{L}\p{M}\p{N}]+)*/gu;

export function words(text: string): string[] {
  return text.match(WORD) ?? [];
}

let graphemes: Intl.Segmenter | null | undefined;
function countGraphemes(text: string): number {
  if (graphemes === undefined) {
    graphemes = typeof Intl !== 'undefined' && 'Segmenter' in Intl ? new Intl.Segmenter('en', { granularity: 'grapheme' }) : null;
  }
  if (!graphemes) return [...text].length;
  let n = 0;
  for (const _ of graphemes.segment(text)) n++;
  return n;
}

export interface TextStats {
  characters: number;
  charactersNoSpaces: number;
  words: number;
  sentences: number;
  paragraphs: number;
  /** Every line, blank ones included. A final line break does not start another. */
  lines: number;
  nonEmptyLines: number;
  readingSeconds: number;
  speakingSeconds: number;
}

export function analyzeText(text: string): TextStats {
  const wordCount = words(text).length;
  const lineList = text === '' ? [] : text.replace(/(\r\n|\n|\r)$/, '').split(/\r\n|\n|\r/);
  // A sentence ends at a run of . ! ? or … followed by a space or the end;
  // "3.14" has no space after its point, so it is not a sentence end.
  const sentences = text.split(/[.!?…]+(?=\s|$)/u).filter((s) => /[\p{L}\p{N}]/u.test(s)).length;
  const paragraphs = text.split(/(?:\r\n|\n|\r)[ \t]*(?:\r\n|\n|\r)/).filter((p) => /\S/.test(p)).length;
  return {
    characters: countGraphemes(text),
    charactersNoSpaces: countGraphemes(text.replace(/\s/gu, '')),
    words: wordCount,
    sentences,
    paragraphs,
    lines: lineList.length,
    nonEmptyLines: lineList.filter((l) => /\S/.test(l)).length,
    readingSeconds: Math.round((wordCount / READING_WPM) * 60),
    speakingSeconds: Math.round((wordCount / SPEAKING_WPM) * 60),
  };
}

/** Short English function words, which top every frequency list and say nothing about a text. */
export const COMMON_WORDS = new Set(
  (
    'a about after all also am an and any are as at be been but by can could did do does for from had has have he her ' +
    'him his how i if in into is it its just me more my no not of on one or our out she so some than that the their ' +
    'them then there these they this to too up us was we were what when which who will with would you your'
  ).split(' '),
);

export function topWords(
  text: string,
  opts: { skipCommon: boolean; limit?: number },
): { word: string; count: number }[] {
  const counts = new Map<string, number>();
  for (const w of words(text)) {
    const k = w.toLowerCase().replace(/’/g, "'");
    if (opts.skipCommon && COMMON_WORDS.has(k)) continue;
    counts.set(k, (counts.get(k) ?? 0) + 1);
  }
  return [...counts]
    .map(([word, count]) => ({ word, count }))
    .sort((a, b) => b.count - a.count || a.word.localeCompare(b.word))
    .slice(0, opts.limit ?? 10);
}

/** "4 min 5 sec", "under 1 sec" style durations for the stats. */
export function formatDuration(seconds: number): string {
  if (seconds <= 0) return '0 sec';
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  if (h) return `${h} hr ${m} min`;
  if (m) return s ? `${m} min ${s} sec` : `${m} min`;
  return `${s} sec`;
}
