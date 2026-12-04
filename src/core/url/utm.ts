/**
 * Campaign (UTM) links: written for a campaign, and read back.
 *
 * Only the utm_ part of the link is touched. Every other parameter keeps the
 * exact bytes it had, because a landing page may read them, and
 * URLSearchParams would re-encode the whole query on the way through.
 */
import { parseUrl } from './parse';
import { buildQuery, decodeQueryPart, joinUrl } from './query';

export interface UtmFields {
  source: string;
  medium: string;
  campaign: string;
  term: string;
  content: string;
}

/** In the order Google's own builder writes them, which is the order people expect to read. */
const ORDER: ReadonlyArray<{ field: keyof UtmFields; plural: string }> = [
  { field: 'source', plural: 'sources' },
  { field: 'medium', plural: 'mediums' },
  { field: 'campaign', plural: 'campaigns' },
  { field: 'term', plural: 'terms' },
  { field: 'content', plural: 'content values' },
];

const MISSING: Partial<Record<keyof UtmFields, string>> = {
  source: 'No source. Google Analytics needs utm_source to credit the visit to this campaign.',
  medium: 'No medium. Google Analytics files visits without utm_medium under "(not set)".',
  campaign: 'No campaign name. Campaign reports will list these visits under "(not set)".',
};

/**
 * Far longer than any link a browser or ad platform will carry, and short
 * enough that the string work here stays instant on the main thread.
 */
export const MAX_URL_CHARS = 16_000;

function capped(url: string): string {
  if (url.length > MAX_URL_CHARS)
    throw new Error(`That link is ${url.length.toLocaleString('en')} characters long. This tool reads links up to ${MAX_URL_CHARS.toLocaleString('en')} characters.`);
  return url;
}

const isUtmKey = (rawKey: string) => decodeQueryPart(rawKey).text.toLowerCase().startsWith('utm_');

interface Split {
  base: string;
  pieces: string[];
  hash: string;
}

function split(url: string): Split {
  const h = url.indexOf('#');
  const head = h >= 0 ? url.slice(0, h) : url;
  const q = head.indexOf('?');
  return {
    base: q >= 0 ? head.slice(0, q) : head,
    pieces: q >= 0 ? head.slice(q + 1).split('&').filter((p) => p !== '') : [],
    hash: h >= 0 ? url.slice(h) : '',
  };
}

const keyOf = (piece: string) => {
  const eq = piece.indexOf('=');
  return eq >= 0 ? piece.slice(0, eq) : piece;
};

function withoutUtm(url: string): string {
  const s = split(url);
  const keep = s.pieces.filter((p) => !isUtmKey(keyOf(p)));
  return `${s.base}${keep.length ? `?${keep.join('&')}` : ''}${s.hash}`;
}

export interface BuiltUtm {
  url: string;
  /** No scheme was typed, so https:// was put in front. */
  assumedScheme: boolean;
  warnings: string[];
}

/**
 * Any utm_ tags the link already carried are replaced, all of them: a tag left
 * over from an older campaign would credit the visit to that one.
 */
export function buildUtmUrl(base: string, fields: UtmFields): BuiltUtm {
  const parsed = parseUrl(capped(base));
  const rows: { key: string; value: string }[] = [];
  const warnings: string[] = [];
  const capitals: string[] = [];
  for (const { field, plural } of ORDER) {
    const value = fields[field].trim();
    if (value === '') {
      const w = MISSING[field];
      if (w) warnings.push(w);
      continue;
    }
    rows.push({ key: `utm_${field}`, value });
    if (value !== value.toLowerCase())
      capitals.push(`${value} has capital letters. Analytics tools count "${value}" and "${value.toLowerCase()}" as two different ${plural}.`);
  }
  return {
    url: joinUrl(withoutUtm(parsed.parts.href), buildQuery(rows, 'percent')),
    assumedScheme: parsed.assumedScheme,
    warnings: [...warnings, ...capitals],
  };
}

export interface ReadUtm {
  /** Every utm_ tag, decoded, in the order the link has them. */
  tags: { key: string; value: string }[];
  /** The link with the utm_ tags taken out and everything else as it was. */
  clean: string;
}

export function readUtm(url: string): ReadUtm {
  const s = capped(url.trim());
  const tags = split(s)
    .pieces.filter((p) => isUtmKey(keyOf(p)))
    .map((p) => {
      const eq = p.indexOf('=');
      return { key: decodeQueryPart(keyOf(p)).text, value: eq >= 0 ? decodeQueryPart(p.slice(eq + 1)).text : '' };
    });
  return { tags, clean: withoutUtm(s) };
}
