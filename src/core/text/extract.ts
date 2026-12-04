/**
 * Pulling one kind of thing out of a mess of text: email addresses, links,
 * phone numbers, numbers, or the links in a Markdown document.
 *
 * These are patterns, not validators. An address that looks right here may
 * not exist, and a phone pattern loose enough for every country will catch the
 * odd long reference number; the page says so rather than pretending otherwise.
 */

export type ExtractKind = 'emails' | 'urls' | 'phones' | 'numbers';

const EMAIL = /[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}/g;
const URL_START = /\b(?:https?:\/\/|www\.)[^\s<>"'`]+/gi;
// An optional +country code and (area code), then 7 to 15 digits with at most
// one space, dot or hyphen between any two.
const PHONE = /(?<![\w+])(?:\+\d{1,3}[ .-]?)?(?:\(\d{1,4}\)[ .-]?)?\d(?:[ .-]?\d){5,14}(?![\w])/g;
const NUMBER = /(?<![\d.,])(?:(?<![\p{L}\p{N}])[-+])?(?:\d{1,3}(?:,\d{3})+|\d+)(?:\.\d+)?(?:[eE][-+]?\d+)?(?!\d)/gu;

/** Trailing punctuation belongs to the sentence, and a closing bracket only if the link opened one. */
function trimUrl(url: string): string {
  let u = url;
  for (;;) {
    const last = u[u.length - 1]!;
    if (/[.,;:!?'"]/.test(last)) {
      u = u.slice(0, -1);
      continue;
    }
    const pair = { ')': '(', ']': '[', '}': '{' }[last];
    if (pair && u.split(pair).length < u.split(last).length) {
      u = u.slice(0, -1);
      continue;
    }
    return u;
  }
}

const count = (s: string, re: RegExp) => (s.match(re) ?? []).length;

export function extract(text: string, kind: ExtractKind, opts: { dedupe: boolean }): string[] {
  let found: string[];
  switch (kind) {
    case 'emails':
      found = text.match(EMAIL) ?? [];
      break;
    case 'urls':
      found = (text.match(URL_START) ?? []).map(trimUrl).filter((u) => !/^(?:https?:\/\/|www\.)$/i.test(u));
      break;
    case 'phones':
      found = (text.match(PHONE) ?? []).filter((p) => {
        const digits = count(p, /\d/g);
        return digits >= 7 && digits <= 15 && !/^\d{4}-\d{2}-\d{2}$/.test(p);
      });
      break;
    case 'numbers':
      found = text.match(NUMBER) ?? [];
      break;
  }
  if (!opts.dedupe) return found;
  // Addresses and host names do not care about case; a path might, so links dedupe exactly.
  const key = kind === 'emails' ? (s: string) => s.toLowerCase() : (s: string) => s;
  const seen = new Set<string>();
  return found.filter((s) => {
    const k = key(s);
    if (seen.has(k)) return false;
    seen.add(k);
    return true;
  });
}

export interface MarkdownLink {
  text: string;
  url: string;
  image: boolean;
}

const INLINE =
  /(!?)\[((?:[^[\]\\]|\\.|\[[^[\]]*\])*)\]\(\s*(<[^>\n]*>|(?:[^()\s]|\([^()\s]*\))+)(?:\s+(?:"[^"]*"|'[^']*'|\([^)]*\)))?\s*\)/g;
const AUTOLINK = /<((?:https?|mailto):[^>\s]+)>/g;
const DEFINITION = /^ {0,3}\[([^\]]+)\]:[ \t]*<?([^\s>]+)>?.*$/gm;

/** Code is blanked out first, with the same length, so a link shown as code is not reported. */
function blankCode(md: string): string {
  const blank = (s: string) => s.replace(/[^\n]/g, ' ');
  return md.replace(/^(```|~~~)[^\n]*\n[\s\S]*?(?:^\1[^\n]*$|$(?![\s\S]))/gm, blank).replace(/(`+)[^`\n]+?\1/g, blank);
}

export function extractMarkdownLinks(md: string): MarkdownLink[] {
  const src = blankCode(md);
  const out: { at: number; link: MarkdownLink }[] = [];
  for (const m of src.matchAll(INLINE)) {
    out.push({ at: m.index, link: { text: m[2]!, url: m[3]!.replace(/^<|>$/g, ''), image: m[1] === '!' } });
  }
  for (const m of src.matchAll(AUTOLINK)) out.push({ at: m.index, link: { text: m[1]!, url: m[1]!, image: false } });
  for (const m of src.matchAll(DEFINITION)) out.push({ at: m.index, link: { text: m[1]!, url: m[2]!, image: false } });
  return out.sort((a, b) => a.at - b.at).map((o) => o.link);
}
