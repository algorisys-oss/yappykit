/**
 * The one source of randomness for every generator on the site.
 *
 * Everything comes from crypto.getRandomValues, never Math.random, whose output
 * can be predicted from a few samples. The byte source is a parameter only so
 * tests can replay known bytes and check the sampling by hand.
 */

export type RandomBytes = (n: number) => Uint8Array;

export const cryptoBytes: RandomBytes = (n) => {
  const out = new Uint8Array(n);
  // getRandomValues fills at most 65,536 bytes per call.
  for (let i = 0; i < n; i += 65536) crypto.getRandomValues(out.subarray(i, Math.min(n, i + 65536)));
  return out;
};

/**
 * A uniform integer in [0, n).
 *
 * `byte % n` would favour the low values whenever n does not divide the range
 * of the bytes (with 62 characters, a to h would come up 25% more often than
 * the rest). Values in the uneven tail are thrown away and drawn again.
 */
export function randomBelow(n: number, bytes: RandomBytes = cryptoBytes): number {
  if (!Number.isInteger(n) || n < 1 || n > 2 ** 32) throw new RangeError(`Cannot draw a number below ${n}.`);
  if (n === 1) return 0;
  let width = 1;
  while (256 ** width < n) width++;
  const range = 256 ** width;
  const limit = range - (range % n);
  for (;;) {
    const b = bytes(width);
    let v = 0;
    for (const x of b) v = v * 256 + x;
    if (v < limit) return v % n;
  }
}

/** `length` characters, each drawn independently and uniformly from `alphabet`. */
export function randomString(length: number, alphabet: string, bytes: RandomBytes = cryptoBytes): string {
  const chars = [...alphabet];
  if (chars.length === 0) throw new RangeError('The character set needs at least one character.');
  let out = '';
  for (let i = 0; i < length; i++) out += chars[randomBelow(chars.length, bytes)];
  return out;
}
