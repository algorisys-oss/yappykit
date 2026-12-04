/**
 * Repetition a proofreader looks for: the same word typed twice ("the the"),
 * and phrases that keep coming back ("at the end of the day").
 */
import { COMMON_WORDS } from './analyze';

const WORD = /[\p{L}\p{M}\p{N}]+(?:['’-][\p{L}\p{M}\p{N}]+)*/gu;

export interface DoubledWord {
  word: string;
  /** The 1-based line the first of the pair is on. */
  line: number;
  /** The pair as written, with whatever space or line break is between them. */
  text: string;
}

/** Only whitespace may sit between the pair: "No, no" is deliberate, "the the" is a typo. */
export function doubledWords(text: string): DoubledWord[] {
  const out: DoubledWord[] = [];
  let prev: { w: string; start: number; end: number } | null = null;
  for (const m of text.matchAll(WORD)) {
    const cur = { w: m[0].toLowerCase(), start: m.index, end: m.index + m[0].length };
    if (prev && prev.w === cur.w && /^\s+$/.test(text.slice(prev.end, cur.start))) {
      out.push({
        word: cur.w,
        line: text.slice(0, prev.start).split(/\r\n|\n|\r/).length,
        text: text.slice(prev.start, cur.end),
      });
    }
    prev = cur;
  }
  return out;
}

export interface RepeatedPhrase {
  phrase: string;
  words: number;
  count: number;
}

/**
 * Every run of minWords to maxWords words that occurs at least minCount times.
 * Phrases do not cross the end of a sentence or a comma, colon or semicolon.
 * A phrase is dropped when a longer one already listed contains it with the
 * same count, since then it is never used on its own.
 */
export function repeatedPhrases(
  text: string,
  opts: { minWords: number; maxWords: number; minCount: number },
): RepeatedPhrase[] {
  const counts = new Map<string, number>();
  for (const clause of text.split(/[.!?…;:,()\[\]"“”]+/u)) {
    const ws = (clause.match(WORD) ?? []).map((w) => w.toLowerCase().replace(/’/g, "'"));
    for (let n = opts.minWords; n <= opts.maxWords; n++) {
      for (let i = 0; i + n <= ws.length; i++) {
        const gram = ws.slice(i, i + n);
        if (gram.every((w) => COMMON_WORDS.has(w))) continue;
        const k = gram.join(' ');
        counts.set(k, (counts.get(k) ?? 0) + 1);
      }
    }
  }
  const candidates = [...counts]
    .filter(([, c]) => c >= opts.minCount)
    .map(([phrase, count]) => ({ phrase, count, words: phrase.split(' ').length }))
    .sort((a, b) => b.words - a.words || b.count - a.count || a.phrase.localeCompare(b.phrase));
  const kept: RepeatedPhrase[] = [];
  for (const c of candidates) {
    const inside = kept.some((k) => k.count === c.count && ` ${k.phrase} `.includes(` ${c.phrase} `));
    if (!inside) kept.push(c);
  }
  return kept;
}
