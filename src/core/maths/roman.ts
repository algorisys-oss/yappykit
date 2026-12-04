/**
 * Roman numerals, 1 to 3999, in the standard subtractive form.
 *
 * Reading is strict: "IIII" and "IC" are refused rather than quietly accepted,
 * because a converter that reads anything teaches the wrong form. The refusal
 * still works out what the letters add up to and shows the standard spelling.
 */

const PARTS: readonly (readonly [string, number])[] = [
  ['M', 1000], ['CM', 900], ['D', 500], ['CD', 400],
  ['C', 100], ['XC', 90], ['L', 50], ['XL', 40],
  ['X', 10], ['IX', 9], ['V', 5], ['IV', 4], ['I', 1],
];

const LETTERS: Record<string, number> = { I: 1, V: 5, X: 10, L: 50, C: 100, D: 500, M: 1000 };

/** The numeral split into its parts, largest first: 1994 is M + CM + XC + IV. */
export function breakdown(n: number): [string, number][] {
  if (!Number.isInteger(n)) throw new Error('Roman numerals write whole numbers only.');
  if (n < 1 || n > 3999) throw new Error('Roman numerals run from 1 to 3999.');
  const out: [string, number][] = [];
  let rest = n;
  for (const [symbol, value] of PARTS) {
    while (rest >= value) {
      out.push([symbol, value]);
      rest -= value;
    }
  }
  return out;
}

export function toRoman(n: number): string {
  return breakdown(n).map(([symbol]) => symbol).join('');
}

export function fromRoman(text: string): number {
  const typed = text.trim();
  if (typed === '') throw new Error('Enter a Roman numeral, such as XIV.');
  const values = [...typed].map((ch) => {
    const v = LETTERS[ch.toUpperCase()];
    if (v === undefined) throw new Error(`"${ch}" is not a Roman numeral. Use I, V, X, L, C, D and M.`);
    return v;
  });
  // Every numeral letter is at least twice the one below it, so this total is always positive.
  const total = values.reduce((sum, v, i) => sum + (v < (values[i + 1] ?? 0) ? -v : v), 0);
  if (total > 3999) {
    throw new Error(`"${typed}" is not a standard numeral. ${total} is past 3999, the largest standard numeral.`);
  }
  const standard = toRoman(total);
  if (standard !== typed.toUpperCase()) {
    throw new Error(`"${typed}" is not a standard numeral. ${total} is written ${standard}.`);
  }
  return total;
}
