/**
 * The search behind every reference page (HTTP status codes, headers, MIME
 * types, git commands and the rest): one box that filters a table as you type.
 *
 * Every word of the query must appear somewhere in the entry, in any order, so
 * "found not" finds 404 the way a person half-remembering it would type it.
 */

export interface RefDetail {
  label: string;
  value: string;
  /** Show the value in monospace: a command, a pattern, a header value. */
  mono?: boolean;
}

export interface RefEntry {
  id: string;
  /** The thing itself, shown large in monospace: "404", "Content-Type", "git reset". */
  code: string;
  title: string;
  text?: string;
  details?: readonly RefDetail[];
  /** What the Copy button copies. Defaults to `code`. */
  copy?: string;
  /** A heading the entry is listed under, such as "4xx Client errors". */
  group?: string;
  /** Words people search for that the entry does not say. */
  keywords?: string;
}

/** Lower case, no accents. */
export const fold = (s: string): string => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();

const haystack = (e: RefEntry): string =>
  fold(
    [e.code, e.title, e.text ?? '', e.group ?? '', e.keywords ?? '', ...(e.details ?? []).flatMap((d) => [d.label, d.value])].join(
      '\n',
    ),
  );

export function searchReference<T extends RefEntry>(entries: readonly T[], query: string): T[] {
  const words = fold(query).split(/\s+/).filter(Boolean);
  if (words.length === 0) return [...entries];
  const q = words.join(' ');
  const hits = entries.filter((e) => {
    const h = haystack(e);
    return words.every((w) => h.includes(w));
  });
  // An exact code match is almost always what was meant: typing "404" wants 404, not 1404.
  return hits.sort((a, b) => Number(fold(b.code) === q) - Number(fold(a.code) === q));
}
