/** URL slugs: lower-case words joined by hyphens, safe in any path. */

export interface SlugOptions {
  separator?: '-' | '_' | '.';
  lowercase?: boolean;
  /** Longest slug to return. It is cut at a word boundary, never mid-word unless one word is longer. */
  maxLength?: number;
}

// Letters NFKD cannot take apart, because they are letters of their own rather
// than a base letter plus an accent.
const SPELLED: Record<string, string> = {
  ß: 'ss', ẞ: 'SS', æ: 'ae', Æ: 'AE', ø: 'o', Ø: 'O', œ: 'oe', Œ: 'OE', ł: 'l', Ł: 'L',
  đ: 'd', Đ: 'D', ð: 'd', Ð: 'D', þ: 'th', Þ: 'TH', ı: 'i', ĸ: 'k', ŋ: 'n', Ŋ: 'N',
};

export function slugify(text: string, opts: SlugOptions = {}): string {
  const sep = opts.separator ?? '-';
  let s = text
    .replace(/[ßẞæÆøØœŒłŁđĐðÐþÞıĸŋŊ]/g, (c) => SPELLED[c]!)
    .normalize('NFKD')
    // Only Latin letters lose their accents: in kana or Cyrillic the mark is
    // part of the letter (ガ is not カ, й is not и).
    .replace(/(\p{Script=Latin})\p{M}+/gu, '$1')
    .normalize('NFC')
    .replace(/&/g, ' and ')
    .replace(/['’‘`]/g, '');
  if (opts.lowercase ?? true) s = s.toLowerCase();
  const words = s.match(/[\p{L}\p{N}]+/gu) ?? [];
  let out = words.join(sep);
  const max = opts.maxLength;
  if (max && out.length > max) {
    const cut = out.slice(0, max + 1);
    const at = cut.lastIndexOf(sep);
    out = at > 0 ? cut.slice(0, at) : out.slice(0, max);
  }
  return out;
}

/** One slug per non-blank line, for a list of titles. */
export function slugifyLines(text: string, opts: SlugOptions = {}): string {
  return text
    .split(/\r\n|\n|\r/)
    .map((l) => slugify(l, opts))
    .filter((l) => l !== '')
    .join('\n');
}
