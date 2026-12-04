/**
 * Post and caption limits for the networks people write for, each counted the
 * way that network counts. Networks change these numbers and rules without
 * notice; each one's source is noted beside it, and the page tells visitors
 * the same. Checked December 2026.
 */

let cached: Intl.Segmenter | null | undefined;
function segmenter(): Intl.Segmenter | null {
  if (cached === undefined) {
    cached = typeof Intl !== 'undefined' && 'Segmenter' in Intl ? new Intl.Segmenter('en', { granularity: 'grapheme' }) : null;
  }
  return cached;
}

export function graphemes(text: string): string[] {
  const s = segmenter();
  return s ? Array.from(s.segment(text), (g) => g.segment) : [...text];
}

// Plain ASCII is one cluster per character, except CR LF, which is one. This
// shortcut matters to the thread splitter, which counts each post a few times.
const ascii = (t: string) => !/[^\x00-\x7f]/.test(t);
const asciiLength = (t: string) => t.length - (t.match(/\r\n/g)?.length ?? 0);

/** Characters as a reader sees them: an emoji family or a flag is one. */
export function graphemeLength(text: string): number {
  if (ascii(text)) return asciiLength(text);
  const s = segmenter();
  if (!s) return [...text].length;
  let n = 0;
  for (const _ of s.segment(text)) n++;
  return n;
}

// © and ® are pictographic in Unicode but plain text to X and Threads unless
// followed by the emoji selector, and then they are a two-character cluster.
const isEmoji = (g: string) => /\p{Extended_Pictographic}|\p{Regional_Indicator}|⃣/u.test(g) && g !== '©' && g !== '®';

const LINK = /\b(?:https?:\/\/|www\.)[^\s<>"]+/gi;
const trimLink = (url: string) => url.replace(/[.,;:!?'")\]]+$/, '');

/** Splits text into the links in it and the text between them. */
function eachPart(text: string, onText: (t: string) => void, onLink: (url: string) => void): void {
  let at = 0;
  for (const m of text.matchAll(LINK)) {
    const url = trimLink(m[0]);
    if (!/^(?:https?:\/\/|www\.)./i.test(url)) continue;
    onText(text.slice(at, m.index));
    onLink(url);
    at = m.index + url.length;
  }
  onText(text.slice(at));
}

// X's weighting, from twitter-text config/v3.json
// (github.com/twitter/twitter-text/blob/master/config/v3.json): a link counts
// as 23 (transformedURLLength), an emoji as 2, these code point ranges as 1,
// and everything else (Chinese, Japanese, Korean and most other symbols) as 2.
const X_LIGHT: [number, number][] = [
  [0x0000, 0x10ff],
  [0x2000, 0x200d],
  [0x2010, 0x201f],
  [0x2032, 0x2037],
];
const xWeight = (cp: number) => (X_LIGHT.some(([a, b]) => cp >= a && cp <= b) ? 1 : 2);

/** X's weighted length: 280 for a standard account. Text is NFC-normalised first, as X does. */
export function xLength(text: string): number {
  let n = 0;
  eachPart(
    text.normalize('NFC'),
    (t) => {
      // Every ASCII character weighs 1, and none is an emoji.
      if (ascii(t)) return void (n += t.length);
      for (const g of graphemes(t)) {
        if (isEmoji(g)) n += 2;
        else for (const ch of g) n += xWeight(ch.codePointAt(0)!);
      }
    },
    () => (n += 23),
  );
  return n;
}

const utf8 = new TextEncoder();

/**
 * Threads: Meta's developer docs (developers.facebook.com/documentation/threads/posts,
 * Limitations) say a text post is limited to 500 characters and that emojis
 * count as their UTF-8 bytes. Links are not shortened, so they count in full.
 */
export function threadsLength(text: string): number {
  if (ascii(text)) return asciiLength(text);
  let n = 0;
  for (const g of graphemes(text)) n += isEmoji(g) ? utf8.encode(g).length : 1;
  return n;
}

/**
 * Mastodon: docs.joinmastodon.org/user/posting says every link counts as 23
 * characters and a mention of @user@server counts only its user name. The
 * server counts what remains in grapheme clusters.
 */
export function mastodonLength(text: string): number {
  let n = 0;
  eachPart(
    text.replace(/(@[\p{L}\p{N}_.-]+)@[\p{L}\p{N}-]+(?:\.[\p{L}\p{N}-]+)+/gu, '$1'),
    (t) => (n += graphemeLength(t)),
    () => (n += 23),
  );
  return n;
}

export interface Network {
  id: string;
  name: string;
  limit: number;
  count: (text: string) => number;
  /** How this network counts, or what else to know, in one line for the page. */
  note: string;
}

export const NETWORKS: readonly Network[] = [
  {
    // Limit and weighting: twitter-text config/v3.json (maxWeightedTweetLength 280).
    id: 'x',
    name: 'X (Twitter) post',
    limit: 280,
    count: xLength,
    note: 'Links count as 23, emoji and Chinese, Japanese or Korean characters as 2. Premium accounts can post up to 25,000.',
  },
  {
    // Meta developer docs, Threads Posts, Limitations: "Text posts are limited to 500 characters."
    id: 'threads',
    name: 'Threads post',
    limit: 500,
    count: threadsLength,
    note: 'Emoji count as their UTF-8 bytes, so most cost 4. A text attachment can hold 10,000 more.',
  },
  {
    // Bluesky lexicon app.bsky.feed.post: text maxGraphemes 300 (and maxLength 3,000 bytes).
    id: 'bluesky',
    name: 'Bluesky post',
    limit: 300,
    count: graphemeLength,
    note: 'Counted as characters you see, so an emoji is 1. The app shortens long links before posting.',
  },
  {
    // docs.joinmastodon.org/user/posting: "The default character limit is 500 characters."
    id: 'mastodon',
    name: 'Mastodon post',
    limit: 500,
    count: mastodonLength,
    note: 'The default; each server can set its own. Links count as 23, @user@server as @user.',
  },
  {
    // Instagram Help Centre and Meta's Instagram Graph API docs: captions up to 2,200 characters.
    id: 'instagram',
    name: 'Instagram caption',
    limit: 2200,
    count: graphemeLength,
    note: 'Instagram also limits hashtags per post, and has cut that number before. Check the app.',
  },
  {
    // LinkedIn Help, "Share posts": posts up to 3,000 characters.
    id: 'linkedin',
    name: 'LinkedIn post',
    limit: 3000,
    count: graphemeLength,
    note: 'Only the first two or three lines show before "see more".',
  },
  {
    // YouTube Help, "Add video info": titles up to 100 characters; < and > are not allowed.
    id: 'youtube-title',
    name: 'YouTube title',
    limit: 100,
    count: graphemeLength,
    note: 'The < and > characters are not allowed. Search results often cut titles near 70.',
  },
  {
    // YouTube Help, "Add video info": descriptions up to 5,000 characters.
    id: 'youtube-description',
    name: 'YouTube description',
    limit: 5000,
    count: graphemeLength,
    note: 'YouTube\'s upload API measures this in bytes, so emoji and non-Latin text fill it sooner there.',
  },
  {
    // TikTok publishes no in-app figure; 4,000 is what the app accepts as reported by
    // scheduling vendors (Hootsuite, 2025). TikTok's Content Posting API docs cap
    // captions at 2,200 UTF-16 units.
    id: 'tiktok',
    name: 'TikTok caption',
    limit: 4000,
    count: graphemeLength,
    note: 'In the app. Scheduling tools that post through TikTok\'s API stop at 2,200.',
  },
];

export function networkById(id: string): Network {
  const n = NETWORKS.find((x) => x.id === id);
  if (!n) throw new Error(`Unknown network ${id}`);
  return n;
}

export interface NetworkCount {
  id: string;
  name: string;
  limit: number;
  used: number;
  note: string;
}

/** Every network at once. Most share one counter, so each counter runs once. */
export function countAll(text: string): NetworkCount[] {
  const done = new Map<Network['count'], number>();
  return NETWORKS.map((n) => {
    let used = done.get(n.count);
    if (used === undefined) done.set(n.count, (used = n.count(text)));
    return { id: n.id, name: n.name, limit: n.limit, used, note: n.note };
  });
}

/**
 * The counter's own input cap, below the shared one. The longest limit here
 * is 5,000, and nine counts of 500,000 characters of emoji or Chinese take
 * over half a second on a laptop; 50,000 keeps every keystroke quick.
 */
export const MAX_COUNTER_CHARS = 50_000;
