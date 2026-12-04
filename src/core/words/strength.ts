/**
 * How strong a passphrase is, counted for the way passphrase() draws it.
 *
 * passphrase() deals words without repeats, so the second word has one fewer
 * choice than the first. Its own `bits` field uses count × log2(pool), which
 * is a hair high; the figure shown to a visitor comes from here, exact.
 */

/** log2(P × (P−1) × … × (P−count+1)): the ordered draws of `count` different words. */
export function drawBits(pool: number, count: number): number {
  if (pool < 2 || count < 1 || count > pool) return 0;
  let bits = 0;
  for (let i = 0; i < count; i++) bits += Math.log2(pool - i);
  return bits;
}

/** The fewest words that reach `bits`, or Infinity when the pool cannot. */
export function wordsForBits(bits: number, pool: number): number {
  for (let n = 1; n <= pool; n++) if (drawBits(pool, n) >= bits) return n;
  return Infinity;
}

/**
 * What the visitor is protecting, and the strength it calls for.
 *
 * 50 bits is far past what an online guesser gets to try against a site that
 * limits attempts. 80 bits is for a secret that can be attacked offline, at a
 * guesser's full speed: a password manager's master password, disk encryption
 * or an encrypted backup.
 */
export const PASSPHRASE_GOALS = {
  account: { bits: 50 },
  master: { bits: 80 },
} as const;
