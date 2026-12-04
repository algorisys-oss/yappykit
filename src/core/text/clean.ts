/**
 * Cleaning pasted text: HTML tags out, "fancy" Unicode letters back to plain
 * ones, curly quotes straight (or straight ones curly), and extra spaces gone.
 *
 * Each step is its own function so the page can offer them as switches, and
 * cleanText runs the chosen ones in the one order that works: tags first
 * (they hold the other text), spaces last (every other step can leave some).
 */
import { NAMED_ENTITIES } from './html-entities';

const ODD_SPACE = /[   -   　]/g;

export function collapseSpaces(text: string, opts: { blankLines: boolean }): string {
  let s = text
    .replace(ODD_SPACE, ' ')
    .split(/\r\n|\n|\r/)
    .map((l) => l.replace(/[ \t]+/g, ' ').trim())
    .join('\n');
  if (opts.blankLines) s = s.replace(/\n{3,}/g, '\n\n');
  return s.replace(/^\n+|\n+$/g, '');
}

export function straightenQuotes(text: string): string {
  return text.replace(/[‘’‚‛′]/g, "'").replace(/[“”„‟″]/g, '"');
}

// Words that start with an apostrophe because a letter or two was dropped.
const ELISION = /^(?:\d\d(?!\d)|n'|em\b|tis\b|twas\b|cause\b|til\b)/i;
const OPENS_AFTER = /[\s([{<“‘—–-]/;

export function smartenQuotes(text: string): string {
  let out = '';
  for (let i = 0; i < text.length; i++) {
    const ch = text[i]!;
    if (ch !== '"' && ch !== "'") {
      out += ch;
      continue;
    }
    const prev = i === 0 ? '' : text[i - 1]!;
    const opening = prev === '' || OPENS_AFTER.test(prev);
    if (ch === '"') out += opening ? '“' : '”';
    else out += opening && !ELISION.test(text.slice(i + 1)) ? '‘' : '’';
  }
  return out;
}

const BLOCK = 'address|article|aside|blockquote|dd|div|dl|dt|figcaption|figure|footer|h[1-6]|header|hr|li|main|nav|ol|p|pre|section|table|tbody|td|th|thead|tr|ul';
const ENTITY = /&(?:#[xX]([0-9a-fA-F]+);?|#([0-9]+);?|([A-Za-z][A-Za-z0-9]*);)/g;

function decodeEntities(s: string): string {
  return s.replace(ENTITY, (whole, hex: string | undefined, dec: string | undefined, name: string | undefined) => {
    if (name !== undefined) return NAMED_ENTITIES[name] ?? whole;
    const cp = hex !== undefined ? parseInt(hex, 16) : parseInt(dec!, 10);
    // A reference to no real character is left as written rather than guessed at.
    return cp > 0x10ffff || (cp >= 0xd800 && cp <= 0xdfff) || cp === 0 ? whole : String.fromCodePoint(cp);
  });
}

/**
 * The text of an HTML fragment. Done with patterns, not a DOM parser, so it
 * runs anywhere and never fetches an image or runs a script it was handed. A
 * "<" not followed by a letter is not a tag, so "1 < 2" survives.
 */
export function stripHtml(html: string): string {
  const s = html
    .replace(/<!--[\s\S]*?(?:-->|$)/g, '')
    .replace(/<(script|style|template|noscript)\b[^>]*>[\s\S]*?(?:<\/\1\s*>|$)/gi, '')
    .replace(/<br\b[^>]*>/gi, '\n')
    .replace(new RegExp(`</?(?:${BLOCK})\\b[^>]*>`, 'gi'), '\n')
    .replace(/<\/?[A-Za-z][^>]*>/g, '')
    .replace(/<![A-Za-z][^>]*>/g, '');
  return decodeEntities(s)
    .replace(/[ \t]*\n[ \t]*(?:\n[ \t]*)*/g, (run) => (run.includes('\n') ? '\n' : run))
    .replace(/^\n+|\n+$/g, '');
}

// Letterlike symbols that stand in for the gaps in the maths alphabets
// (there is no "Mathematical double-struck capital R": ℝ is used instead).
const LETTERLIKE = 'ℂℊℋℌℍℎℐℑℒℓℕℙℚℛℜℝℤℨℬℭℯℰℱℳℴ';
const SMALL_CAPS: Record<string, string> = {
  ᴀ: 'a', ʙ: 'b', ᴄ: 'c', ᴅ: 'd', ᴇ: 'e', ꜰ: 'f', ɢ: 'g', ʜ: 'h', ɪ: 'i', ᴊ: 'j', ᴋ: 'k', ʟ: 'l', ᴍ: 'm',
  ɴ: 'n', ᴏ: 'o', ᴘ: 'p', ǫ: 'q', ʀ: 'r', ꜱ: 's', ᴛ: 't', ᴜ: 'u', ᴠ: 'v', ᴡ: 'w', ʏ: 'y', ᴢ: 'z',
};
// Strike-through, underline and slash overlays that "text styler" sites add after each letter.
const OVERLAY = /[̵̶̷̸̲̳̅͟]/g;

function plainChar(ch: string): string {
  const cp = ch.codePointAt(0)!;
  if (SMALL_CAPS[ch]) return SMALL_CAPS[ch]!;
  // Negative circled 🅐 and negative squared 🅰 letters have no compatibility mapping.
  if (cp >= 0x1f150 && cp <= 0x1f169) return String.fromCharCode(65 + cp - 0x1f150);
  if (cp >= 0x1f170 && cp <= 0x1f189) return String.fromCharCode(65 + cp - 0x1f170);
  const styled =
    (cp >= 0x1d400 && cp <= 0x1d7ff) || // mathematical bold, italic, script, fraktur, double-struck, monospace
    (cp >= 0x2460 && cp <= 0x24ff) || // circled and parenthesised letters and digits
    (cp >= 0x1f100 && cp <= 0x1f14f) || // squared and parenthesised letters (not the flag letters after them)
    (cp >= 0xff01 && cp <= 0xff5e) || // full-width ASCII
    (cp >= 0x2070 && cp <= 0x209f) || // superscripts and subscripts
    cp === 0xb2 || cp === 0xb3 || cp === 0xb9 ||
    LETTERLIKE.includes(ch);
  return styled ? ch.normalize('NFKC') : ch;
}

/**
 * Plain letters for "𝓯𝓪𝓷𝓬𝔂" text. Only the blocks those generators use are
 * normalised, character by character, so ½, ﬁ, Japanese and accented letters
 * are left exactly as they were; normalising the whole text would change them.
 */
export function fancyToPlain(text: string): string {
  let out = '';
  for (const ch of text.replace(OVERLAY, '')) out += plainChar(ch);
  return out;
}

export interface CleanOptions {
  html: boolean;
  fancy: boolean;
  quotes: 'keep' | 'straight' | 'smart';
  spaces: boolean;
  blankLines: boolean;
}

export const NO_CLEANING: CleanOptions = { html: false, fancy: false, quotes: 'keep', spaces: false, blankLines: false };

export function cleanText(text: string, opts: CleanOptions): string {
  let s = text;
  if (opts.html) s = stripHtml(s);
  if (opts.fancy) s = fancyToPlain(s);
  if (opts.quotes === 'straight') s = straightenQuotes(s);
  if (opts.quotes === 'smart') s = smartenQuotes(straightenQuotes(s));
  if (opts.spaces || opts.blankLines) {
    s = opts.spaces
      ? collapseSpaces(s, { blankLines: opts.blankLines })
      : s.replace(/(\r\n|\n|\r)(?:[ \t]*(\r\n|\n|\r)){2,}/g, '$1$1');
  }
  return s;
}
