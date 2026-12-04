/**
 * Plain letters to their Unicode lookalikes: the "fancy font" styles people
 * paste into bios and posts. The reverse is fancyToPlain in ./clean.
 *
 * Most styles are runs in Mathematical Alphanumeric Symbols, where letter n of
 * the alphabet sits at a fixed offset from A. A few letters were already in
 * Unicode before that block existed (ℬ, ℭ, ℝ and the rest in Letterlike
 * Symbols), so the maths block has unassigned holes where they would go. Each
 * style lists those exceptions; the tests check no letter lands in a hole.
 *
 * Every style is one linear pass, so the caps keep the main thread under a
 * second with room to spare. The all-at-once cap is lower because the page
 * draws every style as its own block of text.
 */

export const MAX_STYLE_CHARS = 100_000;
export const MAX_ALL_CHARS = 5_000;

export type LetterStyle =
  | 'bold'
  | 'italic'
  | 'bold-italic'
  | 'sans'
  | 'sans-bold'
  | 'sans-italic'
  | 'sans-bold-italic'
  | 'script'
  | 'bold-script'
  | 'fraktur'
  | 'bold-fraktur'
  | 'double-struck'
  | 'monospace'
  | 'circled'
  | 'circled-negative'
  | 'squared'
  | 'squared-negative'
  | 'fullwidth'
  | 'small-caps'
  | 'strike'
  | 'slash'
  | 'underline'
  | 'double-underline'
  | 'upside-down';

interface Alphabet {
  /** Code point of the styled A, or null when the style has no capitals of its own. */
  upper: number | null;
  /** Code point of the styled a, or null to use the capitals for small letters too. */
  lower: number | null;
  /** Code point of the styled 0, when the style has digits. */
  digits?: number;
  /** Letters whose styled twin lives outside the run. */
  holes?: Record<string, string>;
}

const ALPHABETS: Partial<Record<LetterStyle, Alphabet>> = {
  bold: { upper: 0x1d400, lower: 0x1d41a, digits: 0x1d7ce },
  italic: { upper: 0x1d434, lower: 0x1d44e, holes: { h: 'ℎ' } },
  'bold-italic': { upper: 0x1d468, lower: 0x1d482 },
  sans: { upper: 0x1d5a0, lower: 0x1d5ba, digits: 0x1d7e2 },
  'sans-bold': { upper: 0x1d5d4, lower: 0x1d5ee, digits: 0x1d7ec },
  'sans-italic': { upper: 0x1d608, lower: 0x1d622 },
  'sans-bold-italic': { upper: 0x1d63c, lower: 0x1d656 },
  script: {
    upper: 0x1d49c,
    lower: 0x1d4b6,
    holes: { B: 'ℬ', E: 'ℰ', F: 'ℱ', H: 'ℋ', I: 'ℐ', L: 'ℒ', M: 'ℳ', R: 'ℛ', e: 'ℯ', g: 'ℊ', o: 'ℴ' },
  },
  'bold-script': { upper: 0x1d4d0, lower: 0x1d4ea },
  fraktur: { upper: 0x1d504, lower: 0x1d51e, holes: { C: 'ℭ', H: 'ℌ', I: 'ℑ', R: 'ℜ', Z: 'ℨ' } },
  'bold-fraktur': { upper: 0x1d56c, lower: 0x1d586 },
  'double-struck': {
    upper: 0x1d538,
    lower: 0x1d552,
    digits: 0x1d7d8,
    holes: { C: 'ℂ', H: 'ℍ', N: 'ℕ', P: 'ℙ', Q: 'ℚ', R: 'ℝ', Z: 'ℤ' },
  },
  monospace: { upper: 0x1d670, lower: 0x1d68a, digits: 0x1d7f6 },
  // Circled digits are not one run: ⓪ sits apart from ①-⑨.
  circled: { upper: 0x24b6, lower: 0x24d0, holes: { '0': '⓪', ...digitRun(0x2460) } },
  // These three have capitals only, so small letters borrow them.
  'circled-negative': { upper: 0x1f150, lower: null },
  squared: { upper: 0x1f130, lower: null },
  'squared-negative': { upper: 0x1f170, lower: null },
};

/** '1' to '9' from a run that starts at 1. */
function digitRun(one: number): Record<string, string> {
  const out: Record<string, string> = {};
  for (let d = 1; d <= 9; d++) out[String(d)] = String.fromCodePoint(one + d - 1);
  return out;
}

// No small capital X was ever encoded, so x stays as it is.
const SMALL_CAPS = 'ᴀʙᴄᴅᴇꜰɢʜɪᴊᴋʟᴍɴᴏᴘǫʀꜱᴛᴜᴠᴡxʏᴢ';

const OVERLAYS: Partial<Record<LetterStyle, string>> = {
  strike: '̶',
  slash: '̸',
  underline: '̲',
  'double-underline': '̳',
};

// Each pair is its own reverse, so flipping twice gives the text back and
// pasting upside-down text in turns it the right way up.
const FLIP_PAIRS: [string, string][] = [
  ['a', 'ɐ'], ['b', 'q'], ['c', 'ɔ'], ['d', 'p'], ['e', 'ǝ'], ['f', 'ɟ'], ['g', 'ƃ'], ['h', 'ɥ'],
  ['i', 'ᴉ'], ['j', 'ɾ'], ['k', 'ʞ'], ['m', 'ɯ'], ['n', 'u'], ['r', 'ɹ'], ['t', 'ʇ'], ['v', 'ʌ'],
  ['w', 'ʍ'], ['y', 'ʎ'],
  ['A', '∀'], ['B', 'ꓭ'], ['C', 'Ɔ'], ['D', 'ꓷ'], ['E', 'Ǝ'], ['F', 'Ⅎ'], ['G', '⅁'], ['J', 'ſ'],
  ['K', 'ꓘ'], ['L', '⅂'], ['M', 'W'], ['P', 'Ԁ'], ['Q', 'Ό'], ['R', 'ᴚ'], ['T', '⊥'], ['U', '∩'],
  ['V', 'Λ'], ['Y', '⅄'],
  ['1', 'Ɩ'], ['2', '↊'], ['3', '↋'], ['4', 'ㄣ'], ['5', 'ϛ'], ['6', '9'], ['7', 'ㄥ'],
  ['.', '˙'], [',', "'"], ['"', '„'], ['?', '¿'], ['!', '¡'], ['(', ')'], ['[', ']'], ['{', '}'],
  ['<', '>'], ['_', '‾'], ['&', '⅋'], [';', '؛'],
];
const FLIP = new Map<string, string>();
for (const [a, b] of FLIP_PAIRS) {
  FLIP.set(a, b);
  FLIP.set(b, a);
}

export const STYLES: readonly { id: LetterStyle; label: string }[] = [
  { id: 'bold', label: 'Bold' },
  { id: 'italic', label: 'Italic' },
  { id: 'bold-italic', label: 'Bold italic' },
  { id: 'sans', label: 'Sans-serif' },
  { id: 'sans-bold', label: 'Sans-serif bold' },
  { id: 'sans-italic', label: 'Sans-serif italic' },
  { id: 'sans-bold-italic', label: 'Sans-serif bold italic' },
  { id: 'script', label: 'Script' },
  { id: 'bold-script', label: 'Bold script' },
  { id: 'fraktur', label: 'Fraktur' },
  { id: 'bold-fraktur', label: 'Bold fraktur' },
  { id: 'double-struck', label: 'Double-struck' },
  { id: 'monospace', label: 'Monospace' },
  { id: 'circled', label: 'Circled' },
  { id: 'circled-negative', label: 'Circled, filled' },
  { id: 'squared', label: 'Squared' },
  { id: 'squared-negative', label: 'Squared, filled' },
  { id: 'fullwidth', label: 'Full-width' },
  { id: 'small-caps', label: 'Small caps' },
  { id: 'strike', label: 'Strike-through' },
  { id: 'slash', label: 'Slashed' },
  { id: 'underline', label: 'Underline' },
  { id: 'double-underline', label: 'Double underline' },
  { id: 'upside-down', label: 'Upside down' },
];

function alphabetChar(ch: string, a: Alphabet): string {
  const hole = a.holes?.[ch];
  if (hole) return hole;
  const c = ch.charCodeAt(0);
  if (c >= 65 && c <= 90 && a.upper !== null) return String.fromCodePoint(a.upper + c - 65);
  if (c >= 97 && c <= 122) {
    if (a.lower !== null) return String.fromCodePoint(a.lower + c - 97);
    if (a.upper !== null) return String.fromCodePoint(a.upper + c - 97);
  }
  if (c >= 48 && c <= 57 && a.digits !== undefined) return String.fromCodePoint(a.digits + c - 48);
  return ch;
}

function fullwidth(ch: string): string {
  const c = ch.charCodeAt(0);
  // Printable ASCII has a full-width twin at a fixed offset; the space has its own.
  if (ch.length === 1 && c >= 0x21 && c <= 0x7e) return String.fromCharCode(c + 0xfee0);
  return ch;
}

function upsideDown(text: string): string {
  // Graphemes, not code points, so an accent stays on its letter when the order turns round.
  const parts = Array.from(new Intl.Segmenter('en', { granularity: 'grapheme' }).segment(text.replace(/\r\n?/g, '\n')), (s) => s.segment);
  let out = '';
  for (let i = parts.length - 1; i >= 0; i--) out += FLIP.get(parts[i]!) ?? parts[i]!;
  return out;
}

function overlay(text: string, mark: string): string {
  let out = '';
  for (const ch of text) out += ch === '\n' || ch === '\r' || /\p{M}/u.test(ch) ? ch : ch + mark;
  return out;
}

function apply(text: string, style: LetterStyle): string {
  if (style === 'upside-down') return upsideDown(text);
  const mark = OVERLAYS[style];
  if (mark) return overlay(text, mark);
  let out = '';
  if (style === 'small-caps') {
    for (const ch of text) {
      out += /^[A-Za-z]$/.test(ch) ? SMALL_CAPS[(ch.charCodeAt(0) | 0x20) - 97]! : ch;
    }
    return out;
  }
  if (style === 'fullwidth') {
    for (const ch of text) out += fullwidth(ch);
    return out;
  }
  const a = ALPHABETS[style]!;
  for (const ch of text) out += ch.length === 1 ? alphabetChar(ch, a) : ch;
  return out;
}

function guard(text: string, cap: number, what: string): void {
  if (text.length > cap) {
    throw new Error(
      `That is ${text.length.toLocaleString('en')} characters. ${what} takes up to ${cap.toLocaleString('en')} characters at a time: split the text and style it in parts.`,
    );
  }
}

export function styleText(text: string, style: LetterStyle): string {
  guard(text, MAX_STYLE_CHARS, 'This tool');
  return apply(text, style);
}

/** Every style at once, in the order of STYLES. */
export function styleAll(text: string): { id: LetterStyle; label: string; text: string }[] {
  guard(text, MAX_ALL_CHARS, 'Showing every style');
  return STYLES.map((s) => ({ ...s, text: apply(text, s.id) }));
}
