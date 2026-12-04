/**
 * Lorem ipsum: placeholder text from the words of the classic passage, a
 * scrambled piece of Cicero's De finibus that typesetters have used since the
 * 1500s and that Letraset and Aldus PageMaker made the default.
 *
 * Sentences and paragraphs are drawn at random from those words, with lengths
 * in the range real prose has, so a layout is tested against text that wraps
 * the way text will. The randomness comes from random.ts like every generator
 * here; nothing about lorem ipsum is secret, but one source is simpler.
 */
import { cryptoBytes, randomBelow, type RandomBytes } from './random';

export type LoremUnit = 'paragraphs' | 'sentences' | 'words' | 'items';
export type LoremFormat = 'plain' | 'html';

export const LOREM_LIMITS: Record<LoremUnit, number> = {
  paragraphs: 100,
  sentences: 500,
  words: 5000,
  items: 200,
};

const CLASSIC =
  'lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod tempor incididunt ut labore et dolore magna aliqua ut enim ad minim veniam quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur excepteur sint occaecat cupidatat non proident sunt in culpa qui officia deserunt mollit anim id est laborum';

export const LOREM_WORDS: readonly string[] = [...new Set(CLASSIC.split(' '))];

const OPENING = 'Lorem ipsum dolor sit amet, consectetur adipiscing elit.';
const OPENING_WORDS = CLASSIC.split(' ');

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const between = (lo: number, hi: number, bytes: RandomBytes) => lo + randomBelow(hi - lo + 1, bytes);
const word = (bytes: RandomBytes) => LOREM_WORDS[randomBelow(LOREM_WORDS.length, bytes)]!;

function sentence(bytes: RandomBytes): string {
  const n = between(6, 14, bytes);
  const ws = Array.from({ length: n }, () => word(bytes));
  // Long sentences get one comma, as long sentences in the original do.
  if (n >= 9) {
    const at = between(2, n - 4, bytes);
    ws[at] = `${ws[at]},`;
  }
  return `${cap(ws.join(' '))}.`;
}

function paragraph(bytes: RandomBytes, first: boolean): string {
  const n = between(4, 7, bytes);
  const ss = Array.from({ length: n }, () => sentence(bytes));
  if (first) ss[0] = OPENING;
  return ss.join(' ');
}

function item(bytes: RandomBytes): string {
  return cap(Array.from({ length: between(2, 6, bytes) }, () => word(bytes)).join(' '));
}

/** `count` units of placeholder text, one string per unit. */
export function lorem(unit: LoremUnit, count: number, classic: boolean, bytes: RandomBytes = cryptoBytes): string[] {
  const max = LOREM_LIMITS[unit];
  if (!Number.isInteger(count) || count < 1) throw new RangeError(`Ask for at least 1 of the ${unit}.`);
  if (count > max) throw new RangeError(`This makes up to ${max.toLocaleString('en')} ${unit} at a time.`);
  switch (unit) {
    case 'paragraphs':
      return Array.from({ length: count }, (_, i) => paragraph(bytes, classic && i === 0));
    case 'sentences':
      return Array.from({ length: count }, (_, i) => (classic && i === 0 ? OPENING : sentence(bytes)));
    case 'items':
      return Array.from({ length: count }, (_, i) => (classic && i === 0 ? 'Lorem ipsum dolor sit amet' : item(bytes)));
    case 'words': {
      const ws = Array.from({ length: count }, (_, i) =>
        classic && i < OPENING_WORDS.length ? OPENING_WORDS[i]! : word(bytes),
      );
      ws[0] = cap(ws[0]!);
      return ws;
    }
  }
}

/** The units joined as plain text or as HTML. */
export function loremOutput(units: readonly string[], unit: LoremUnit, format: LoremFormat): string {
  if (format === 'plain') {
    if (unit === 'paragraphs') return units.join('\n\n');
    if (unit === 'items') return units.join('\n');
    return units.join(' ');
  }
  if (unit === 'paragraphs') return units.map((p) => `<p>${p}</p>`).join('\n');
  if (unit === 'items') return `<ul>\n${units.map((i) => `  <li>${i}</li>`).join('\n')}\n</ul>`;
  return `<p>${units.join(' ')}</p>`;
}
