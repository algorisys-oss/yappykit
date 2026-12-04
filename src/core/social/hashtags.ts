/**
 * Words or phrases turned into hashtags. CamelCase is the default because a
 * screen reader can read #SummerSale as two words but spells or garbles
 * #summersale, and sighted readers parse it faster too.
 */
import { capMessage } from './cap';
import { tagKey } from './tags';

export interface HashtagOptions {
  /** One tag per line or comma-separated item, or one tag per word. */
  split: 'phrase' | 'word';
  /** CamelCase capitalises each word's first letter and leaves the rest as typed. */
  style: 'camel' | 'lower' | 'keep';
}

export interface HashtagResult {
  tags: string[];
  /** Items left out because a tag with no letter, such as #2024, is not linked. */
  skipped: string[];
  /** Items that made a tag already in the list. */
  repeats: number;
}

const upperFirst = (w: string) => {
  const first = String.fromCodePoint(w.codePointAt(0)!);
  return first.toUpperCase() + w.slice(first.length);
};

export function makeHashtags(text: string, opts: HashtagOptions): HashtagResult {
  const tooLong = capMessage(text.length);
  if (tooLong) throw new Error(tooLong);
  const items = text.split(opts.split === 'phrase' ? /[\n,;]+/ : /[\s,;]+/);
  const seen = new Set<string>();
  const out: HashtagResult = { tags: [], skipped: [], repeats: 0 };
  for (const item of items) {
    // An apostrophe joins its word ("don't" is dont); every other symbol splits words.
    const words = item.replace(/['’]/g, '').match(/[\p{L}\p{M}\p{N}_]+/gu);
    if (!words) continue;
    const body =
      opts.style === 'camel' ? words.map(upperFirst).join('') : opts.style === 'lower' ? words.join('').toLowerCase() : words.join('');
    if (!/\p{L}/u.test(body)) {
      out.skipped.push(item.trim());
      continue;
    }
    const tag = `#${body}`;
    const key = tagKey(tag);
    if (seen.has(key)) {
      out.repeats++;
      continue;
    }
    seen.add(key);
    out.tags.push(tag);
  }
  return out;
}
