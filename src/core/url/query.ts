/**
 * Query strings, read and written the way browsers and form posts do.
 *
 * Reading is forgiving on purpose. URLSearchParams quietly turns a broken
 * escape such as "100%" into a replacement character or leaves it, and never
 * says which; a person debugging a link wants the rest decoded and the broken
 * bit named. So each part is decoded here, and anything that will not decode
 * is kept exactly as typed, with a note saying where it is.
 */

export interface Decoded {
  text: string;
  /** What could not be decoded, for the person: '"%zz" at position 4 is not ...'. */
  problems: string[];
}

const utf8 = new TextDecoder('utf-8', { fatal: true });

/** One key or value: + is a space (form encoding), %XX runs are UTF-8 bytes. */
export function decodeQueryPart(raw: string): Decoded {
  const s = raw.replace(/\+/g, ' ');
  const problems: string[] = [];
  let text = '';
  let i = 0;
  while (i < s.length) {
    if (s[i] !== '%') {
      text += s[i];
      i += 1;
      continue;
    }
    const start = i;
    const bytes: number[] = [];
    while (s[i] === '%' && /^[0-9a-fA-F]{2}$/.test(s.slice(i + 1, i + 3))) {
      bytes.push(parseInt(s.slice(i + 1, i + 3), 16));
      i += 3;
    }
    if (bytes.length === 0) {
      const bad = /^%[^%\s]{0,2}/.exec(s.slice(i))![0];
      problems.push(`"${bad}" at position ${i + 1} is not a percent sign followed by two hex digits`);
      text += bad;
      i += bad.length;
      continue;
    }
    try {
      text += utf8.decode(Uint8Array.from(bytes));
    } catch {
      const run = s.slice(start, i);
      problems.push(`"${run}" at position ${start + 1} is not UTF-8 (it may come from an old page that used Latin-1)`);
      text += run;
    }
  }
  return { text, problems };
}

export interface QueryParam {
  key: string;
  value: string;
  /** The same key appears more than once in the query. */
  repeated: boolean;
  /** False for a bare flag such as "debug" with no "=". */
  hasValue: boolean;
  problems: string[];
}

/** The query part of whatever was pasted: a whole URL, "?a=1" or "a=1". */
function queryOf(input: string): string {
  let s = input.trim();
  const q = s.indexOf('?');
  if (q >= 0) s = s.slice(q + 1);
  else if (/^[a-z][a-z0-9+.-]*:\/\//i.test(s)) return '';
  const hash = s.indexOf('#');
  return hash >= 0 ? s.slice(0, hash) : s;
}

export function parseQuery(input: string): { params: QueryParam[] } {
  const pieces = queryOf(input)
    .split('&')
    .filter((p) => p !== '');
  const params = pieces.map((piece) => {
    const eq = piece.indexOf('=');
    const k = decodeQueryPart(eq >= 0 ? piece.slice(0, eq) : piece);
    const v = decodeQueryPart(eq >= 0 ? piece.slice(eq + 1) : '');
    return {
      key: k.text,
      value: v.text,
      repeated: false,
      hasValue: eq >= 0,
      problems: [...k.problems.map((p) => `in the name: ${p}`), ...v.problems.map((p) => `in the value: ${p}`)],
    };
  });
  const counts = new Map<string, number>();
  for (const p of params) counts.set(p.key, (counts.get(p.key) ?? 0) + 1);
  for (const p of params) p.repeated = counts.get(p.key)! > 1;
  return { params };
}

/** One value per key, or an array where a key repeats, as most server frameworks read it. */
export function queryToJson(params: readonly QueryParam[]): Record<string, string | string[]> {
  const map = new Map<string, string | string[]>();
  for (const p of params) {
    const had = map.get(p.key);
    if (had === undefined) map.set(p.key, p.repeated ? [p.value] : p.value);
    else (had as string[]).push(p.value);
  }
  // fromEntries defines own properties, so a key named "__proto__" stays a plain key.
  return Object.fromEntries(map);
}

/** plus: spaces as + like an HTML form posts them. percent: spaces as %20. */
export type SpaceStyle = 'plus' | 'percent';

export function buildQuery(rows: readonly { key: string; value: string }[], spaces: SpaceStyle): string {
  // encodeURIComponent escapes a real "+" as %2B, so + can only ever mean a space.
  const enc = (s: string) => (spaces === 'plus' ? encodeURIComponent(s).replace(/%20/g, '+') : encodeURIComponent(s));
  return rows
    .filter((r) => r.key !== '')
    .map((r) => `${enc(r.key)}=${enc(r.value)}`)
    .join('&');
}

/** The base URL with the query added: after any query it already has, before its #fragment. */
export function joinUrl(base: string, query: string): string {
  const b = base.trim();
  if (query === '') return b;
  if (b === '') return `?${query}`;
  const h = b.indexOf('#');
  const head = h >= 0 ? b.slice(0, h) : b;
  const hash = h >= 0 ? b.slice(h) : '';
  const sep = /[?&]$/.test(head) ? '' : head.includes('?') ? '&' : '?';
  return `${head}${sep}${query}${hash}`;
}
