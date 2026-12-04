/**
 * Long text split into numbered posts for a thread. Each post ends between
 * sentences where it can, between words where a sentence is too long for one
 * post, and inside a word only when the word alone is (a pasted hash or
 * token). The "3/7" number is part of each post, so it is counted in the limit.
 *
 * Main thread, so the input is capped: 100,000 characters, a thread of
 * several hundred posts, is split in well under a second on a laptop.
 */
import { capMessage } from './cap';
import { graphemes } from './networks';
import { splitSentences } from '../text/sentences';

export const MAX_THREAD_CHARS = 100_000;
export const MIN_THREAD_LIMIT = 20;

export type Numbering = 'end' | 'start' | 'none';

export interface ThreadOptions {
  limit: number;
  /** The network's own length, e.g. xLength, where a link counts as 23. */
  count: (text: string) => number;
  numbering: Numbering;
}

interface Unit {
  text: string;
  /** Starts a paragraph, so it joins the post before it with a blank line. */
  para: boolean;
}

/**
 * Sentences, as whole slices of the text: anything splitSentences leaves out
 * (an emoji or a rule after a full stop) stays with the sentence before it.
 */
function units(text: string): Unit[] {
  const out: Unit[] = [];
  for (const p of text.split(/\r?\n[ \t]*\r?\n/)) {
    const para = p.trim();
    if (!para) continue;
    const starts = [0];
    let at = 0;
    for (const s of splitSentences(para)) {
      const i = para.indexOf(s, at);
      if (i > 0) starts.push(i);
      at = i + s.length;
    }
    starts.forEach((start, k) => {
      const t = para.slice(start, starts[k + 1]).trim();
      if (t) out.push({ text: t, para: k === 0 && out.length > 0 });
    });
  }
  return out;
}

const label = (i: number, total: number) => `${i}/${total}`;

function decorate(body: string, i: number, total: number, numbering: Numbering): string {
  if (numbering === 'none') return body;
  return numbering === 'end' ? `${body} ${label(i, total)}` : `${label(i, total)} ${body}`;
}

interface Token {
  text: string;
  /** What joins it to the token before it in the same post. */
  sep: string;
}

/**
 * The pieces a post may end after: whole sentences, or the words of a
 * sentence too long for any post, or the characters of a word that is.
 */
function tokens(list: Unit[], fits: (piece: string) => boolean): Token[] {
  const out: Token[] = [];
  for (const u of list) {
    const sep = u.para ? '\n\n' : ' ';
    if (fits(u.text)) {
      out.push({ text: u.text, sep });
      continue;
    }
    u.text.split(/\s+/).forEach((w, k) => {
      const wsep = k === 0 ? sep : ' ';
      if (fits(w)) out.push({ text: w, sep: wsep });
      else graphemes(w).forEach((g, j) => out.push({ text: g, sep: j === 0 ? wsep : '' }));
    });
  }
  return out;
}

const join = (list: Token[], from: number, to: number) => {
  let s = list[from]!.text;
  for (let i = from + 1; i < to; i++) s += list[i]!.sep + list[i]!.text;
  return s;
};

/** The most tokens from `from` on, up to `most`, that pass `ok`; at least one. */
function longest(from: number, most: number, ok: (to: number) => boolean): number {
  let good = 1;
  let bad = most + 1;
  while (bad - good > 1) {
    const mid = (good + bad) >> 1;
    if (ok(from + mid)) good = mid;
    else bad = mid;
  }
  return good;
}

/**
 * Greedy: each post takes as many tokens as fit. Counting every candidate
 * post in full is slow for non-Latin text, so the search adds up each token's
 * own count instead, then checks the chosen post once in full. The sum is
 * exact or higher than the real count except in odd cases (a link glued to a
 * word too long to post, split into characters); then the post is searched
 * again with full counts.
 */
function pack(list: Token[], count: (s: string) => number, room: number, fits: (body: string) => boolean): string[] {
  const sum = [0];
  const own = list.map((t, j) => {
    const c = count(t.text);
    sum.push(sum[j]! + c + count(t.sep));
    return c;
  });
  const posts: string[] = [];
  let i = 0;
  while (i < list.length) {
    const from = i;
    const cost = (to: number) => own[from]! + sum[to]! - sum[from + 1]!;
    // A single cluster heavier than a whole post (a long emoji sequence on
    // Threads) goes over rather than being lost; the page flags the post.
    let k = longest(from, list.length - from, (to) => cost(to) <= room);
    if (k > 1 && !fits(join(list, from, from + k))) k = longest(from, k, (to) => fits(join(list, from, to)));
    posts.push(join(list, from, from + k));
    i += k;
  }
  return posts;
}

export function splitThread(text: string, opts: ThreadOptions): string[] {
  const tooLong = capMessage(text.length, MAX_THREAD_CHARS);
  if (tooLong) throw new Error(tooLong);
  if (!(opts.limit >= MIN_THREAD_LIMIT)) throw new Error(`Pick a limit of at least ${MIN_THREAD_LIMIT} characters, so each post has room for its number and some text.`);
  const whole = text.trim();
  if (!whole) return [];
  const total = opts.count(whole);
  if (total <= opts.limit) return [whole];

  const list = units(whole);
  // Each counter call has a fixed cost that dwarfs counting one character, and
  // a text split into characters repeats the same few, so counts are kept.
  const seen = new Map<string, number>([[whole, total]]);
  const count = (t: string) => {
    let c = seen.get(t);
    if (c === undefined) {
      c = opts.count(t);
      seen.set(t, c);
    }
    return c;
  };
  // Size the number for a guessed total, checking each post with the widest
  // number of that many digits. If the thread outgrows the guess (10 posts
  // where 9 were assumed), pack again with the wider number.
  let guess = 10 ** String(Math.ceil(total / opts.limit)).length - 1;
  for (;;) {
    const fits = (body: string) => opts.count(decorate(body, guess, guess, opts.numbering)) <= opts.limit;
    const room = opts.limit - opts.count(decorate('', guess, guess, opts.numbering));
    const posts = pack(tokens(list, (piece) => count(piece) <= room), count, room, fits);
    if (opts.numbering === 'none' || String(posts.length).length <= String(guess).length) {
      return posts.map((p, i) => decorate(p, i + 1, posts.length, opts.numbering));
    }
    guess = 10 ** String(posts.length).length - 1;
  }
}
