/**
 * The line jobs people do to lists: trim, drop blank lines, remove duplicates,
 * sort or shuffle, number. They run as one pipeline in a fixed order, because
 * "remove duplicates" after "trim" finds more duplicates than before it, and
 * numbering anything but the final order would number the wrong lines.
 */

export type LineOrder = 'keep' | 'alpha' | 'natural' | 'numeric' | 'length' | 'reverse' | 'shuffle';
export type Dedupe = 'off' | 'keep-first' | 'keep-last';

export interface LineOptions {
  trim: boolean;
  removeEmpty: boolean;
  dedupe: Dedupe;
  /** Treat "Apple" and "apple" as the same line when removing duplicates. */
  ignoreCase: boolean;
  order: LineOrder;
  /** Flip the sort. Has no effect on keep, reverse or shuffle. */
  descending: boolean;
  number: boolean;
  /** For shuffle: a whole number from 0 up to, not including, max. Defaults to crypto. */
  random?: (max: number) => number;
}

export const DEFAULT_LINE_OPTIONS: LineOptions = {
  trim: false,
  removeEmpty: false,
  dedupe: 'off',
  ignoreCase: false,
  order: 'keep',
  descending: false,
  number: false,
};

/**
 * A uniform whole number below max from the browser's cryptographic source.
 * Values from the top, partial block of the 32-bit range are thrown away, so
 * no line is more likely than another to land in a given place.
 */
export function cryptoRandom(max: number): number {
  const limit = Math.floor(0x100000000 / max) * max;
  const buf = new Uint32Array(1);
  for (;;) {
    crypto.getRandomValues(buf);
    if (buf[0]! < limit) return buf[0]! % max;
  }
}

/** Fisher-Yates: every order equally likely, given a fair source. */
export function shuffleInPlace<T>(items: T[], random: (max: number) => number = cryptoRandom): T[] {
  for (let i = items.length - 1; i > 0; i--) {
    const j = random(i + 1);
    [items[i], items[j]] = [items[j]!, items[i]!];
  }
  return items;
}

function firstNumber(line: string): number | null {
  const m = line.match(/-?\d[\d,]*(?:\.\d+)?/);
  if (!m) return null;
  const n = Number(m[0].replace(/,/g, ''));
  return Number.isFinite(n) ? n : null;
}

const alpha = new Intl.Collator('en');
const natural = new Intl.Collator('en', { numeric: true });

export interface LineResult {
  text: string;
  lines: number;
  removedDuplicates: number;
  removedEmpty: number;
}

export function processLines(text: string, opts: LineOptions): LineResult {
  if (text === '') return { text: '', lines: 0, removedDuplicates: 0, removedEmpty: 0 };
  const eol = text.includes('\r\n') ? '\r\n' : '\n';
  const finalBreak = /(\r\n|\n|\r)$/.test(text);
  let lines = text.replace(/(\r\n|\n|\r)$/, '').split(/\r\n|\n|\r/);

  if (opts.trim) lines = lines.map((l) => l.trim());

  let removedEmpty = 0;
  if (opts.removeEmpty) {
    const before = lines.length;
    lines = lines.filter((l) => l.trim() !== '');
    removedEmpty = before - lines.length;
  }

  let removedDuplicates = 0;
  if (opts.dedupe !== 'off') {
    const key = (l: string) => (opts.ignoreCase ? l.toLowerCase() : l);
    const seen = new Set<string>();
    const source = opts.dedupe === 'keep-last' ? [...lines].reverse() : lines;
    const kept = source.filter((l) => {
      const k = key(l);
      if (seen.has(k)) return false;
      seen.add(k);
      return true;
    });
    removedDuplicates = lines.length - kept.length;
    lines = opts.dedupe === 'keep-last' ? kept.reverse() : kept;
  }

  const dir = opts.descending ? -1 : 1;
  switch (opts.order) {
    case 'alpha':
      lines.sort((a, b) => dir * alpha.compare(a, b));
      break;
    case 'natural':
      lines.sort((a, b) => dir * natural.compare(a, b));
      break;
    case 'length':
      lines.sort((a, b) => dir * ([...a].length - [...b].length));
      break;
    case 'numeric': {
      // Lines with no number keep their order after the numbered ones, whichever way the sort runs.
      const withNum = lines.map((l) => ({ l, n: firstNumber(l) }));
      const numbered = withNum.filter((x) => x.n !== null).sort((a, b) => dir * (a.n! - b.n!));
      lines = [...numbered, ...withNum.filter((x) => x.n === null)].map((x) => x.l);
      break;
    }
    case 'reverse':
      lines.reverse();
      break;
    case 'shuffle':
      shuffleInPlace(lines, opts.random);
      break;
    case 'keep':
      break;
  }

  if (opts.number) {
    const width = String(lines.length).length;
    lines = lines.map((l, i) => `${String(i + 1).padStart(width)}. ${l}`);
  }

  return {
    text: lines.join(eol) + (finalBreak && lines.length ? eol : ''),
    lines: lines.length,
    removedDuplicates,
    removedEmpty,
  };
}
