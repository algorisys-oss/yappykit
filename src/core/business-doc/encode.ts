/**
 * What the PDF's built-in fonts can draw.
 *
 * The business documents use the standard 14 PDF fonts (Helvetica and its
 * bold), so the file needs nothing embedded and opens the same everywhere.
 * Those fonts are WinAnsi encoded: printable ASCII, Latin-1 and a few dozen
 * typographic characters. A rupee sign, a Cyrillic name or Chinese text is
 * outside that set, and pdf-lib throws if asked to draw it.
 *
 * The repo ships no general text font to embed instead (only a display face),
 * and pdf-lib needs fontkit, which is not a dependency, to embed one. So the
 * honest course is to replace each such character with "?" and report it, so
 * the page can name the characters before the visitor sends the file to anyone.
 *
 * The check is a plain table rather than a pdf-lib call so the form can warn as
 * the visitor types without loading pdf-lib; encode.test.ts holds it equal to
 * pdf-lib's own Helvetica character set.
 */

/** WinAnsi's characters in 0x80 to 0x9F, the only ones outside Latin-1. */
const WIN_ANSI_EXTRA = '€‚ƒ„…†‡ˆ‰Š‹ŒŽ‘’“”•–—˜™š›œžŸ';

/**
 * Characters with an exact-enough plain equivalent are swapped rather than
 * reported. Intl puts no-break and narrow no-break spaces inside some currency
 * amounts, and nobody needs warning that one became an ordinary space. Line
 * breaks pass through for the layout to split on.
 */
const FOLD: Record<string, string> = {
  '\n': '\n',
  '\t': ' ',
  '\u00A0': ' ',
  '\u2007': ' ',
  '\u2009': ' ',
  '\u202F': ' ',
  '\u2011': '-',
  '\u2212': '-',
};

export function canPrint(ch: string): boolean {
  const code = ch.codePointAt(0)!;
  if (code >= 0x20 && code <= 0x7e) return true;
  if (code >= 0xa0 && code <= 0xff) return true;
  return WIN_ANSI_EXTRA.includes(ch);
}

export interface Printable {
  text: string;
  /** Distinct characters that became "?", in first-seen order. */
  missing: string[];
}

export function printable(src: string): Printable {
  const missing: string[] = [];
  let text = '';
  for (const ch of src) {
    const folded = FOLD[ch];
    if (folded !== undefined) text += folded;
    else if (canPrint(ch)) text += ch;
    else {
      if (!missing.includes(ch)) missing.push(ch);
      text += '?';
    }
  }
  return { text, missing };
}

/** Every character across `texts` that the PDF would print as "?". */
export function unprintable(texts: readonly string[]): string[] {
  const seen: string[] = [];
  for (const t of texts) for (const ch of printable(t).missing) if (!seen.includes(ch)) seen.push(ch);
  return seen;
}
