/** Heading text and anchors, shared by the renderer and the table of contents. */
import type { Tokens } from 'marked';

/**
 * GitHub's heading anchors: lower case, punctuation dropped, each space a
 * hyphen, and -1, -2 on repeats. Returns a function that remembers what it
 * has handed out, so call slugger() once per document.
 */
export function slugger(): (text: string) => string {
  const seen = new Map<string, number>();
  return (text: string) => {
    const base = text
      .trim()
      .toLowerCase()
      .replace(/[^\p{L}\p{M}\p{N}\p{Pc} -]/gu, '')
      .replace(/ /g, '-');
    const n = seen.get(base);
    seen.set(base, (n ?? -1) + 1);
    return n === undefined ? base : `${base}-${n + 1}`;
  };
}

/** The visible text of inline tokens: what a heading reads as once rendered. */
export function plainText(tokens: readonly Tokens.Generic[] | undefined, fallback = ''): string {
  if (!tokens) return fallback;
  return tokens
    .map((t) => {
      if (t.type === 'image') return (t as Tokens.Image).text;
      if (t.type === 'br') return ' ';
      if (t.type === 'html') return '';
      if ('tokens' in t && t.tokens) return plainText(t.tokens as Tokens.Generic[]);
      return 'text' in t ? String(t.text) : '';
    })
    .join('');
}
