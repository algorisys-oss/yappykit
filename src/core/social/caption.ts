/**
 * A caption tidied before it is pasted into Instagram, LinkedIn or another
 * app: lines trimmed, runs of blank lines cut to one, the blank lines that
 * remain filled so the app cannot drop them, and the hashtags gathered into
 * one block at the end.
 *
 * Instagram in particular has removed empty lines from captions at times, and
 * a space at the end of a line can make it drop the break after it. A line
 * holding one invisible character is not empty, so it survives.
 */
import { capMessage } from './cap';
import { extractTags, tagKey } from './tags';

export type BlankFiller = 'invisible' | 'dot' | 'none';

export const BLANK_FILLER: Record<BlankFiller, string> = {
  // U+2800 BRAILLE PATTERN BLANK: a real character that draws nothing and that
  // the apps do not strip as whitespace, unlike a space or U+200B.
  invisible: '⠀',
  dot: '.',
  none: '',
};

export interface CaptionOptions {
  filler: BlankFiller;
  /** Move lines of hashtags, and hashtags at the end of a line, into one block at the end. */
  hashtagsToEnd: boolean;
}

export interface CaptionResult {
  text: string;
  /** Hashtags in the block at the end. */
  moved: number;
  /** Blank lines in the result, each holding the filler. */
  blankLines: number;
}

const TAG = '[#＃][\\p{L}\\p{M}\\p{N}_]+';
const TAG_LINE = new RegExp(`^(?:${TAG}[\\s,]*)+$`, 'u');
const TAG_TAIL = new RegExp(`(?:\\s+${TAG})+$`, 'u');
// A filler from an earlier run counts as blank, so formatting twice changes nothing.
const isBlank = (line: string) => /^(?:\.|⠀|​)?$/u.test(line);

export function formatCaption(text: string, opts: CaptionOptions): CaptionResult {
  const tooLong = capMessage(text.length);
  if (tooLong) throw new Error(tooLong);

  const pulled: string[] = [];
  const kept: string[] = [];
  for (const raw of text.split(/\r\n|\r|\n/)) {
    let line = raw.trim();
    if (isBlank(line)) {
      // Only one blank line between paragraphs, and none at the start.
      if (kept.length && kept[kept.length - 1] !== '') kept.push('');
      continue;
    }
    if (opts.hashtagsToEnd) {
      if (TAG_LINE.test(line)) {
        pulled.push(...line.split(/[\s,]+/).filter(Boolean));
        continue;
      }
      const tail = TAG_TAIL.exec(line);
      if (tail) {
        pulled.push(...tail[0].trim().split(/\s+/));
        line = line.slice(0, tail.index).trimEnd();
      }
    }
    kept.push(line);
  }
  while (kept.length && kept[kept.length - 1] === '') kept.pop();

  // A tag already in the text, or already pulled, would only be counted twice.
  const seen = new Set(extractTags(kept.join('\n'), 'hashtag').items.map((i) => tagKey(i.tag)));
  const block: string[] = [];
  for (const t of pulled) {
    const tag = t.replace(/^＃/, '#');
    const key = tagKey(tag);
    if (seen.has(key)) continue;
    seen.add(key);
    block.push(tag);
  }
  if (block.length) {
    if (kept.length) kept.push('');
    kept.push(block.join(' '));
  }

  const fill = BLANK_FILLER[opts.filler];
  return {
    text: kept.map((l) => (l === '' ? fill : l)).join('\n'),
    moved: block.length,
    blankLines: kept.filter((l) => l === '').length,
  };
}
