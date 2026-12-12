/**
 * Bold-start reading: the first part of each word in bold, so the eye lands
 * on it and the brain fills in the rest. One linear pass, so it runs on the
 * main thread behind MAX_BIONIC_CHARS.
 *
 * A "word" is a run of letters (with marks and inner apostrophes). Numbers,
 * punctuation and spaces pass through unbolded, and every character of the
 * input is kept, in order, so the output is the same text, only marked up.
 */

export const MAX_BIONIC_CHARS = 500_000;

export interface Segment {
  bold: string;
  rest: string;
}

/** Letters to bold: the share of the word given by strength, rounded up, at least one. */
export function boldLength(word: string, strength = 0.5): number {
  const n = [...word].length;
  return Math.max(1, Math.min(n, Math.ceil(n * strength)));
}

const WORD = /\p{L}[\p{L}\p{M}]*(?:['’]\p{L}[\p{L}\p{M}]*)*/gu;

export function bionicSegments(text: string, strength = 0.5): Segment[] {
  if (text.length > MAX_BIONIC_CHARS) {
    throw new Error(
      `That is ${text.length.toLocaleString('en')} characters. This tool takes up to ${MAX_BIONIC_CHARS.toLocaleString('en')} at a time: convert the text in parts.`,
    );
  }
  const out: Segment[] = [];
  let last = 0;
  for (const m of text.matchAll(WORD)) {
    if (m.index > last) out.push({ bold: '', rest: text.slice(last, m.index) });
    const letters = [...m[0]];
    const k = boldLength(m[0], strength);
    out.push({ bold: letters.slice(0, k).join(''), rest: letters.slice(k).join('') });
    last = m.index + m[0].length;
  }
  if (last < text.length) out.push({ bold: '', rest: text.slice(last) });
  return out;
}

const escapeHtml = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** HTML with <b> for the bold parts and <br> at line breaks, ready to paste into a page or email. */
export function bionicHtml(text: string, strength = 0.5): string {
  return bionicSegments(text, strength)
    .map((s) => (s.bold ? `<b>${escapeHtml(s.bold)}</b>` : '') + escapeHtml(s.rest).replace(/\r?\n/g, '<br>\n'))
    .join('');
}

const escapeMd = (s: string) => s.replace(/([\\*_`])/g, '\\$1');

/** Markdown with **bold**; asterisks and underscores in the text are escaped so they stay literal. */
export function bionicMarkdown(text: string, strength = 0.5): string {
  return bionicSegments(text, strength)
    .map((s) => (s.bold ? `**${escapeMd(s.bold)}**` : '') + escapeMd(s.rest))
    .join('');
}
