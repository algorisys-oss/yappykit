/**
 * The text scans behind the extract, duplicate-word and repeated-phrase
 * tools, as one request in and one plain result out, so the same code runs in
 * a unit test and inside scan.worker.ts.
 *
 * They run in a worker because their cost is not bounded by length alone. The
 * email pattern is quadratic in the length of a run of text with no spaces
 * (a pasted image as a data: URL takes seconds), and the phrase finder grows
 * with the number of distinct phrases. A worker that overruns can be killed;
 * the tab cannot.
 */
import { extract, type ExtractKind } from './extract';
import { doubledWords, repeatedPhrases, type DoubledWord, type RepeatedPhrase } from './repeats';
import { topWords, words } from './analyze';

/** About 300 pages of prose. Past this the result would be too long to read anyway. */
export const MAX_SCAN_CHARS = 2_000_000;
export const MAX_TOP_WORDS = 20;
export const MAX_PHRASES = 200;
/** Phrases longer than this are rare, and every extra length adds a pass over the text. */
const MAX_PHRASE_WORDS = 8;

export type ScanRequest =
  | { job: 'extract'; text: string; kind: ExtractKind; dedupe: boolean }
  | { job: 'words'; text: string; skipCommon: boolean }
  | { job: 'phrases'; text: string; minWords: number };

export type ScanResult =
  | { job: 'extract'; items: string[]; found: number }
  | { job: 'words'; words: number; doubled: DoubledWord[]; top: { word: string; count: number }[] }
  | { job: 'phrases'; phrases: RepeatedPhrase[]; total: number }
  | { job: 'too-long'; chars: number };

export function runScan(req: ScanRequest): ScanResult {
  if (req.text.length > MAX_SCAN_CHARS) return { job: 'too-long', chars: req.text.length };
  switch (req.job) {
    case 'extract': {
      const all = extract(req.text, req.kind, { dedupe: false });
      const items = req.dedupe ? extract(req.text, req.kind, { dedupe: true }) : all;
      return { job: 'extract', items, found: all.length };
    }
    case 'words':
      return {
        job: 'words',
        words: words(req.text).length,
        doubled: doubledWords(req.text),
        top: topWords(req.text, { skipCommon: req.skipCommon, limit: Infinity })
          .filter((w) => w.count > 1)
          .slice(0, MAX_TOP_WORDS),
      };
    case 'phrases': {
      const found = repeatedPhrases(req.text, {
        minWords: req.minWords,
        maxWords: Math.max(req.minWords, MAX_PHRASE_WORDS),
        minCount: 2,
      });
      // A writer cares first about the phrase they lean on most, then the longest.
      found.sort((a, b) => b.count - a.count || b.words - a.words || a.phrase.localeCompare(b.phrase));
      return { job: 'phrases', phrases: found.slice(0, MAX_PHRASES), total: found.length };
    }
  }
}
