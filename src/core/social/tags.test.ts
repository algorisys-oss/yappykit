import { describe, expect, it } from 'vitest';
import { capMessage, MAX_SOCIAL_CHARS } from './cap';
import { extractTags, formatTags, sortTags } from './tags';

describe('extractTags: hashtags', () => {
  it('lists each tag once with its count, in order of first appearance', () => {
    const r = extractTags('Sunrise #travel #Lisbon. More #travel and #TRAVEL later.', 'hashtag');
    expect(r.items).toEqual([
      { tag: '#travel', count: 3 },
      { tag: '#Lisbon', count: 1 },
    ]);
    expect(r.total).toBe(4);
  });

  it('keeps letters from any script', () => {
    const r = extractTags('#東京 #café #москва #ข่าว', 'hashtag');
    expect(r.items.map((i) => i.tag)).toEqual(['#東京', '#café', '#москва', '#ข่าว']);
  });

  it('skips tags with no letter, links, colour codes after a word and C#', () => {
    const r = extractTags('#1 #2024 page.html#top https://a.io/#x C# &#39; ok #real_one', 'hashtag');
    expect(r.items.map((i) => i.tag)).toEqual(['#real_one']);
  });

  it('accepts the full-width sign and writes it as #', () => {
    expect(extractTags('＃日本', 'hashtag').items[0]!.tag).toBe('#日本');
  });

  it('stops at punctuation and emoji', () => {
    expect(extractTags('#sun! #moon🌙, (#stars)', 'hashtag').items.map((i) => i.tag)).toEqual(['#sun', '#moon', '#stars']);
  });
});

describe('extractTags: mentions', () => {
  it('finds handles, not email addresses', () => {
    const r = extractTags('Thanks @ana_b and @Ana_B! Write to ana@mail.com or ping @bo.', 'mention');
    expect(r.items).toEqual([
      { tag: '@ana_b', count: 2 },
      { tag: '@bo', count: 1 },
    ]);
  });

  it('keeps Bluesky domain handles and Mastodon full addresses whole', () => {
    const r = extractTags('cc @alice.bsky.social and @bob@mastodon.social.', 'mention');
    expect(r.items.map((i) => i.tag)).toEqual(['@alice.bsky.social', '@bob@mastodon.social']);
  });

  it('keeps letters from any script and needs at least one letter', () => {
    const r = extractTags('@józef @ユーザー 3 @ 2 @2', 'mention');
    expect(r.items.map((i) => i.tag)).toEqual(['@józef', '@ユーザー']);
  });
});

describe('sortTags and formatTags', () => {
  const items = [
    { tag: '#b', count: 1 },
    { tag: '#a', count: 3 },
    { tag: '#c', count: 3 },
  ];
  it('sorts by count, ties in their original order', () => {
    expect(sortTags(items, 'count').map((i) => i.tag)).toEqual(['#a', '#c', '#b']);
    expect(sortTags(items, 'appearance')).toBe(items);
  });
  it('joins as one line or a column', () => {
    expect(formatTags(items, 'line')).toBe('#b #a #c');
    expect(formatTags(items, 'column')).toBe('#b\n#a\n#c');
  });
});

describe('capMessage', () => {
  it('is null within the cap and explains past it', () => {
    expect(capMessage(MAX_SOCIAL_CHARS)).toBeNull();
    expect(capMessage(MAX_SOCIAL_CHARS + 1)).toMatch(/up to 500,000 characters/);
  });
});
