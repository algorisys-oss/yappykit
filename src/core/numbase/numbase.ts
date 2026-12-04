/**
 * Whole numbers in any base from 2 to 36, at any size.
 *
 * BigInt throughout: Number loses digits past 2^53, which is exactly where
 * people paste 64-bit IDs, hashes and masks, and a converter that silently
 * rounds them is worse than none.
 */

const DIGITS = '0123456789abcdefghijklmnopqrstuvwxyz';

/** The prefix each base is commonly written with. Stripped only when it agrees with the base, since "0b1" is a valid hex number. */
const PREFIX: Record<number, string> = { 2: '0b', 8: '0o', 16: '0x' };

function checkBase(base: number): void {
  if (!Number.isInteger(base) || base < 2 || base > 36) {
    throw new Error(`The base must be a whole number from 2 to 36, not ${base}.`);
  }
}

/** Reads `input` as a whole number in `base`. Spaces and underscores between digits are ignored. */
export function parseInBase(input: string, base: number): bigint {
  checkBase(base);
  // Positions are reported in the input as typed, counted from 1.
  let i = 0;
  while (i < input.length && /\s/.test(input[i]!)) i++;
  let negative = false;
  if (input[i] === '-' || input[i] === '+') {
    negative = input[i] === '-';
    i++;
  }
  const prefix = PREFIX[base];
  if (prefix && input.slice(i, i + 2).toLowerCase() === prefix) i += 2;

  const big = BigInt(base);
  let value = 0n;
  let digits = 0;
  for (; i < input.length; i++) {
    const ch = input[i]!;
    if (ch === '_' || /\s/.test(ch)) continue;
    const d = DIGITS.indexOf(ch.toLowerCase());
    if (d < 0 || d >= base) {
      throw new Error(`"${ch}" at position ${i + 1} is not a digit in base ${base}. Base ${base} uses ${describeDigits(base)}.`);
    }
    value = value * big + BigInt(d);
    digits++;
  }
  if (digits === 0) throw new Error('There are no digits to convert yet.');
  return negative ? -value : value;
}

function describeDigits(base: number): string {
  if (base <= 10) return `the digits 0 to ${base - 1}`;
  return `0 to 9 and a to ${DIGITS[base - 1]}`;
}

export function formatInBase(n: bigint, base: number): string {
  checkBase(base);
  return n.toString(base);
}

/** "11111111" as "1111 1111": groups of `size` from the right. */
export function groupDigits(s: string, size: number, sep = ' '): string {
  const sign = s.startsWith('-') ? '-' : '';
  const body = sign ? s.slice(1) : s;
  const out: string[] = [];
  for (let end = body.length; end > 0; end -= size) out.unshift(body.slice(Math.max(0, end - size), end));
  return sign + out.join(sep);
}

/** How many bits the magnitude needs: 255 needs 8. */
export function bitLength(n: bigint): number {
  const m = n < 0n ? -n : n;
  return m === 0n ? 1 : m.toString(2).length;
}
