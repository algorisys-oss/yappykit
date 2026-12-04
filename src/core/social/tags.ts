/**
 * Hashtags and @mentions pulled out of a post, a caption or an export of
 * comments, each listed once with how often it appears.
 *
 * The networks disagree on the fine print (X handles are 15 Latin letters,
 * Instagram allows dots, Bluesky handles are domain names, Mastodon adds
 * @server), so the patterns are the loose union: letters from any script,
 * digits and underscores, with dots and hyphens inside a handle. A tag with
 * no letter at all, such as #1 or #2024, is skipped because none of the
 * networks link it.
 */

export type TagKind = 'hashtag' | 'mention';

export interface TagCount {
  /** The tag as first written, with its # or @. */
  tag: string;
  count: number;
}

export interface TagResult {
  /** Each tag once, in order of first appearance. */
  items: TagCount[];
  /** Every occurrence, repeats included. */
  total: number;
}

const WORD = '\\p{L}\\p{M}\\p{N}_';
// A # straight after a letter, a slash or & is part of a word, a link or an
// HTML entity (C#, page.html#top, a.io/#x, &#39;), not a hashtag.
export const HASHTAG = new RegExp(`(?<![${WORD}&/#＃])[#＃]([${WORD}]+)`, 'gu');
// A letter before the @ makes it an email address, not a mention.
const MENTION = new RegExp(
  `(?<![${WORD}.@/])@([${WORD}](?:[${WORD}.-]*[${WORD}])?)(?:@([\\p{L}\\p{N}-]+(?:\\.[\\p{L}\\p{N}-]+)+))?`,
  'gu',
);

const hasLetter = (s: string) => /\p{L}/u.test(s);

/** Tags are case-insensitive on every network, so #Travel and #travel are one tag. */
export const tagKey = (tag: string) => tag.normalize('NFC').toLowerCase();

export function extractTags(text: string, kind: TagKind): TagResult {
  const counts = new Map<string, TagCount>();
  let total = 0;
  const re = kind === 'hashtag' ? HASHTAG : MENTION;
  for (const m of text.matchAll(re)) {
    if (!hasLetter(m[1]!)) continue;
    const tag = kind === 'hashtag' ? `#${m[1]}` : m[0];
    total++;
    const key = tagKey(tag);
    const seen = counts.get(key);
    if (seen) seen.count++;
    else counts.set(key, { tag, count: 1 });
  }
  return { items: [...counts.values()], total };
}

export function sortTags(items: TagCount[], order: 'appearance' | 'count'): TagCount[] {
  if (order === 'appearance') return items;
  // Array sort is stable, so tags with the same count keep their order of appearance.
  return [...items].sort((a, b) => b.count - a.count);
}

export function formatTags(items: TagCount[], layout: 'line' | 'column'): string {
  return items.map((i) => i.tag).join(layout === 'line' ? ' ' : '\n');
}
