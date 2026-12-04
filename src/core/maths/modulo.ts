/**
 * Integer division and remainder under the three conventions languages use,
 * on BigInt so any size of whole number is exact.
 *
 * Truncated (C, Java, JavaScript's %): the quotient rounds toward zero, so the
 * remainder takes the dividend's sign. Floored (Python's %, Excel's MOD): the
 * quotient rounds down, so the remainder takes the divisor's sign. Euclidean:
 * the remainder is never negative. All three keep a = n × q + r.
 */

export interface Division {
  quotient: bigint;
  remainder: bigint;
}

export interface ModuloResult {
  truncated: Division;
  floored: Division;
  euclidean: Division;
}

export function parseBigInt(text: string, label: string): bigint {
  const cleaned = text.trim().replace(/[,\s_]/g, '');
  if (cleaned === '') throw new Error(`Enter a whole number for ${label}.`);
  const m = /^([+-]?\d+)(?:\.(\d*))?$/.exec(cleaned);
  if (!m) throw new Error(`"${text.trim()}" is not a whole number. Check ${label}.`);
  if (m[2] !== undefined && /[1-9]/.test(m[2])) throw new Error(`${label} must be a whole number.`);
  return BigInt(m[1]!);
}

export function modulo(a: bigint, n: bigint): ModuloResult {
  if (n === 0n) throw new Error('The divisor cannot be 0: nothing divides by zero.');
  const q = a / n;
  const r = a % n;
  const truncated = { quotient: q, remainder: r };
  const floored = r !== 0n && r < 0n !== n < 0n ? { quotient: q - 1n, remainder: r + n } : { ...truncated };
  const euclidean = r >= 0n
    ? { ...truncated }
    : n > 0n ? { quotient: q - 1n, remainder: r + n } : { quotient: q + 1n, remainder: r - n };
  return { truncated, floored, euclidean };
}
