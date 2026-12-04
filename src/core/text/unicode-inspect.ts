import { DecodeError } from './decode-error';

/**
 * What a piece of text is made of, one code point at a time.
 *
 * Names: the full Unicode name list is about a megabyte, far too much for a
 * page that also has to load fast, so names here come from rules and a short
 * table: ASCII, Latin letters with accents (named from their decomposition),
 * and the invisible or look-alike characters people actually go hunting for.
 * Anything else gets no name rather than a guessed one.
 */

export interface CodePointInfo {
  char: string;
  codePoint: string;
  decimal: number;
  name: string | null;
  category: string;
  utf8: string;
  utf16: string;
}

const CATEGORIES: [RegExp, string][] = (
  [
    ['Lu', 'Uppercase letter'], ['Ll', 'Lowercase letter'], ['Lt', 'Titlecase letter'], ['Lm', 'Modifier letter'],
    ['Lo', 'Other letter'], ['Mn', 'Nonspacing mark'], ['Mc', 'Spacing mark'], ['Me', 'Enclosing mark'],
    ['Nd', 'Decimal digit'], ['Nl', 'Letter number'], ['No', 'Other number'], ['Pc', 'Connector punctuation'],
    ['Pd', 'Dash punctuation'], ['Ps', 'Open punctuation'], ['Pe', 'Close punctuation'], ['Pi', 'Initial quote'],
    ['Pf', 'Final quote'], ['Po', 'Other punctuation'], ['Sm', 'Math symbol'], ['Sc', 'Currency symbol'],
    ['Sk', 'Modifier symbol'], ['So', 'Other symbol'], ['Zs', 'Space separator'], ['Zl', 'Line separator'],
    ['Zp', 'Paragraph separator'], ['Cc', 'Control'], ['Cf', 'Format'], ['Cs', 'Surrogate'], ['Co', 'Private use'],
  ] as const
).map(([gc, label]) => [new RegExp(`^\\p{${gc}}$`, 'u'), label]);

export function categoryOf(char: string): string {
  for (const [re, label] of CATEGORIES) if (re.test(char)) return label;
  return 'Unassigned';
}

const C0 = [
  'Null', 'Start of heading', 'Start of text', 'End of text', 'End of transmission', 'Enquiry', 'Acknowledge',
  'Bell', 'Backspace', 'Character tabulation (tab)', 'Line feed (LF)', 'Line tabulation', 'Form feed',
  'Carriage return (CR)', 'Shift out', 'Shift in', 'Data link escape', 'Device control one', 'Device control two',
  'Device control three', 'Device control four', 'Negative acknowledge', 'Synchronous idle',
  'End of transmission block', 'Cancel', 'End of medium', 'Substitute', 'Escape', 'File separator',
  'Group separator', 'Record separator', 'Unit separator',
];

const ASCII_PUNCT: Record<string, string> = {
  ' ': 'Space', '!': 'Exclamation mark', '"': 'Quotation mark', '#': 'Number sign', $: 'Dollar sign',
  '%': 'Percent sign', '&': 'Ampersand', "'": 'Apostrophe', '(': 'Left parenthesis', ')': 'Right parenthesis',
  '*': 'Asterisk', '+': 'Plus sign', ',': 'Comma', '-': 'Hyphen-minus', '.': 'Full stop', '/': 'Solidus',
  ':': 'Colon', ';': 'Semicolon', '<': 'Less-than sign', '=': 'Equals sign', '>': 'Greater-than sign',
  '?': 'Question mark', '@': 'Commercial at', '[': 'Left square bracket', '\\': 'Reverse solidus',
  ']': 'Right square bracket', '^': 'Circumflex accent', _: 'Low line', '`': 'Grave accent',
  '{': 'Left curly bracket', '|': 'Vertical line', '}': 'Right curly bracket', '~': 'Tilde',
};

const DIGITS = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine'];

/** Characters worth naming because they hide, or pass for something else. */
const SPECIAL: Record<number, string> = {
  0x7f: 'Delete', 0x85: 'Next line (NEL)', 0xa0: 'No-break space', 0xad: 'Soft hyphen', 0xa9: 'Copyright sign',
  0xae: 'Registered sign', 0xb0: 'Degree sign', 0xb7: 'Middle dot', 0xd7: 'Multiplication sign',
  0xf7: 'Division sign', 0xa3: 'Pound sign', 0xa5: 'Yen sign', 0xa7: 'Section sign', 0xb6: 'Pilcrow sign',
  0x1680: 'Ogham space mark', 0x180e: 'Mongolian vowel separator', 0x2002: 'En space', 0x2003: 'Em space',
  0x2004: 'Three-per-em space', 0x2005: 'Four-per-em space', 0x2006: 'Six-per-em space', 0x2007: 'Figure space',
  0x2008: 'Punctuation space', 0x2009: 'Thin space', 0x200a: 'Hair space', 0x200b: 'Zero-width space',
  0x200c: 'Zero-width non-joiner', 0x200d: 'Zero-width joiner', 0x200e: 'Left-to-right mark',
  0x200f: 'Right-to-left mark', 0x2010: 'Hyphen', 0x2011: 'Non-breaking hyphen', 0x2012: 'Figure dash',
  0x2013: 'En dash', 0x2014: 'Em dash', 0x2015: 'Horizontal bar', 0x2018: 'Left single quotation mark',
  0x2019: 'Right single quotation mark', 0x201c: 'Left double quotation mark',
  0x201d: 'Right double quotation mark', 0x2022: 'Bullet', 0x2026: 'Horizontal ellipsis',
  0x2028: 'Line separator', 0x2029: 'Paragraph separator', 0x202a: 'Left-to-right embedding',
  0x202b: 'Right-to-left embedding', 0x202c: 'Pop directional formatting', 0x202d: 'Left-to-right override',
  0x202e: 'Right-to-left override', 0x202f: 'Narrow no-break space', 0x205f: 'Medium mathematical space',
  0x2060: 'Word joiner', 0x2066: 'Left-to-right isolate', 0x2067: 'Right-to-left isolate',
  0x2068: 'First strong isolate', 0x2069: 'Pop directional isolate', 0x20ac: 'Euro sign', 0x2122: 'Trade mark sign',
  0x2212: 'Minus sign', 0x3000: 'Ideographic space', 0xfeff: 'Byte order mark', 0xfffd: 'Replacement character',
  0x0391: 'Greek capital letter alpha', 0x03b1: 'Greek small letter alpha', 0x0430: 'Cyrillic small letter a',
  0x0410: 'Cyrillic capital letter a', 0x043e: 'Cyrillic small letter o', 0x0435: 'Cyrillic small letter ie',
};

/** Combining marks, so "é" can be named "Latin small letter e with acute" from its decomposition. */
const MARKS: Record<number, string> = {
  0x300: 'grave', 0x301: 'acute', 0x302: 'circumflex', 0x303: 'tilde', 0x304: 'macron', 0x306: 'breve',
  0x307: 'dot above', 0x308: 'diaeresis', 0x30a: 'ring above', 0x30b: 'double acute', 0x30c: 'caron',
  0x323: 'dot below', 0x327: 'cedilla', 0x328: 'ogonek',
};

export function charName(cp: number): string | null {
  if (cp < 0x20) return C0[cp]!;
  if (SPECIAL[cp]) return SPECIAL[cp]!;
  if (MARKS[cp]) return `Combining ${MARKS[cp]} accent`.replace('accent accent', 'accent');
  const ch = String.fromCodePoint(cp);
  if (ASCII_PUNCT[ch]) return ASCII_PUNCT[ch]!;
  if (/^[A-Z]$/.test(ch)) return `Latin capital letter ${ch}`;
  if (/^[a-z]$/.test(ch)) return `Latin small letter ${ch}`;
  if (/^[0-9]$/.test(ch)) return `Digit ${DIGITS[cp - 48]}`;
  const parts = [...ch.normalize('NFD')];
  if (parts.length === 2 && /^[A-Za-z]$/.test(parts[0]!)) {
    const mark = MARKS[parts[1]!.codePointAt(0)!];
    if (mark) return `${charName(parts[0]!.codePointAt(0)!)} with ${mark}`;
  }
  return null;
}

const hex = (n: number, width: number) => n.toString(16).toUpperCase().padStart(width, '0');

export function inspectText(text: string): CodePointInfo[] {
  const enc = new TextEncoder();
  return [...text].map((char) => {
    const cp = char.codePointAt(0)!;
    const units: string[] = [];
    for (let i = 0; i < char.length; i++) units.push(hex(char.charCodeAt(i), 4));
    return {
      char,
      codePoint: `U+${hex(cp, 4)}`,
      decimal: cp,
      name: charName(cp),
      category: categoryOf(char),
      utf8: [...enc.encode(char)].map((b) => hex(b, 2)).join(' '),
      utf16: units.join(' '),
    };
  });
}

/**
 * "How long is this text" has four honest answers: what a reader counts
 * (graphemes), Unicode code points, JavaScript's .length (UTF-16 units), and
 * the bytes it takes on disk or in a database column (UTF-8).
 */
export function textStats(text: string): { graphemes: number; codePoints: number; utf16: number; utf8: number } {
  const seg = new Intl.Segmenter(undefined, { granularity: 'grapheme' });
  return {
    graphemes: [...seg.segment(text)].length,
    codePoints: [...text].length,
    utf16: text.length,
    utf8: new TextEncoder().encode(text).length,
  };
}

const TOKEN = /(?:U\+|0x|\\u\{|\\u|\\U|&#x)([0-9a-f]+)\}?;?|&#([0-9]+);?|([0-9]+)/iy;
const SEP = /[\s,;]+/y;

/**
 * Code points back to text. Takes U+00E9, 0xE9, é, \u{e9}, &#233;,
 * &#xE9; and plain decimal codes (the ASCII-code form), mixed if need be.
 * A surrogate pair written as two escapes is joined into its character.
 */
export function fromCodePoints(input: string): string {
  const codes: number[] = [];
  let i = 0;
  while (i < input.length) {
    SEP.lastIndex = i;
    if (SEP.test(input)) {
      i = SEP.lastIndex;
      continue;
    }
    TOKEN.lastIndex = i;
    const m = TOKEN.exec(input);
    if (!m) {
      const bad = input.slice(i).match(/^[^\s,;]+/)![0];
      throw new DecodeError(`"${bad}" at position ${i + 1} is not a code point. Use U+00E9, 0xE9, \\u00e9, &#233; or 233.`);
    }
    codes.push(m[1] !== undefined ? parseInt(m[1], 16) : parseInt(m[2] ?? m[3]!, 10));
    i = TOKEN.lastIndex;
  }
  let out = '';
  for (let k = 0; k < codes.length; k++) {
    const cp = codes[k]!;
    const label = `U+${hex(cp, 4)}`;
    if (cp > 0x10ffff) throw new DecodeError(`${label} is beyond U+10FFFF, the last code point Unicode has.`);
    if (cp >= 0xd800 && cp <= 0xdbff && codes[k + 1]! >= 0xdc00 && codes[k + 1]! <= 0xdfff) {
      out += String.fromCharCode(cp, codes[k + 1]!);
      k++;
      continue;
    }
    if (cp >= 0xd800 && cp <= 0xdfff) {
      throw new DecodeError(`${label} is half of a UTF-16 surrogate pair, not a character on its own.`);
    }
    out += String.fromCodePoint(cp);
  }
  return out;
}
