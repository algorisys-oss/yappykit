import { cryptoBytes, randomString, type RandomBytes } from './random';
import { LOOKALIKES, SETS } from './ids';

/**
 * Passwords: the character sets kept apart, so a rule like "at least one
 * digit" can be met without bending the odds, and the strength counted for
 * the rules actually in force.
 */

export interface PasswordSets {
  lower: boolean;
  upper: boolean;
  digits: boolean;
  symbols: boolean;
  noLookalikes?: boolean;
}

/** What a visitor asks for, solved into sets and a length. */
export const PASSWORD_GOALS = {
  // Kept in a password manager, so length is free and every set is on.
  // Most sign-up forms demand one of each, so it is always met.
  website: { sets: { lower: true, upper: true, digits: true, symbols: true }, length: 20, requireEach: true, group: 0 },
  // Typed by hand on a phone or a TV remote: no shift, no symbols, nothing
  // that reads as something else, and longer to make up for the smaller set.
  // 32 characters at 5 bits each, 16 long, is 80 bits.
  typeable: { sets: { lower: true, upper: false, digits: true, symbols: false, noLookalikes: true }, length: 16, requireEach: false, group: 4 },
} as const satisfies Record<string, { sets: PasswordSets; length: number; requireEach: boolean; group: number }>;

/** The chosen sets, each as its own string, in a stable order. Empty sets are left out. */
export function passwordGroups(o: PasswordSets): string[] {
  const drop = o.noLookalikes ? new Set(LOOKALIKES) : new Set<string>();
  const keep = (s: string) => [...s].filter((c) => !drop.has(c)).join('');
  const chosen: (string | false | undefined)[] = [o.lower && SETS.lower, o.upper && SETS.upper, o.digits && SETS.digits, o.symbols && SETS.symbols];
  return chosen
    .filter((s): s is string => typeof s === 'string')
    .map(keep)
    .filter((s) => s.length > 0);
}

export interface PasswordOptions {
  length: number;
  /** Character sets with no character in common. */
  groups: readonly string[];
  /** Every set must appear at least once. */
  requireEach: boolean;
}

/**
 * One password, every character drawn uniformly from all the sets together.
 *
 * When every set must appear, a password that misses one is thrown away whole
 * and drawn again. Patching it (swapping in a digit at a random spot) is the
 * common shortcut, and it makes the swapped-in characters likelier than the
 * rest. Redrawing keeps every qualifying password equally likely, which is
 * what passwordBits counts. At 20 characters about one draw in thirteen is
 * redrawn, so the cost is nothing.
 */
export function generatePassword(o: PasswordOptions, bytes: RandomBytes = cryptoBytes): string {
  const alphabet = o.groups.join('');
  if (alphabet.length === 0) throw new RangeError('Choose at least one kind of character.');
  if (o.requireEach && o.length < o.groups.length) {
    throw new RangeError(`To hold one of each kind of character the password needs at least ${o.groups.length} characters.`);
  }
  for (;;) {
    const pw = randomString(o.length, alphabet, bytes);
    if (!o.requireEach || o.groups.every((g) => [...g].some((c) => pw.includes(c)))) return pw;
  }
}

/**
 * Bits of entropy: log2 of how many passwords the settings can produce.
 *
 * Without rules that is length × log2(alphabet). With "one of each" the
 * passwords that miss a set are not possible, so they are taken off by
 * inclusion and exclusion: the share of all passwords that qualify is
 * Σ over subsets S of the sets of (−1)^|S| × ((N − |S's characters|) / N)^length.
 * Worked as a share rather than a count so 94^1024 never has to be a number.
 */
export function passwordBits(groupSizes: readonly number[], length: number, requireEach: boolean): number {
  const n = groupSizes.reduce((a, b) => a + b, 0);
  if (n === 0 || length < 1) return 0;
  const all = length * Math.log2(n);
  if (!requireEach) return all;
  let share = 0;
  for (let mask = 0; mask < 1 << groupSizes.length; mask++) {
    let left = n;
    let sign = 1;
    groupSizes.forEach((size, i) => {
      if (mask & (1 << i)) {
        left -= size;
        sign = -sign;
      }
    });
    share += sign * (left / n) ** length;
  }
  return share <= 0 ? 0 : all + Math.log2(share);
}

/** "abcd-efgh-ij": blocks that are easier to read off one screen and type into another. */
export function groupChars(s: string, size: number, sep: string): string {
  const chars = [...s];
  const out: string[] = [];
  for (let i = 0; i < chars.length; i += size) out.push(chars.slice(i, i + size).join(''));
  return out.join(sep);
}
