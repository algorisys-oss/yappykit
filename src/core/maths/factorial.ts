/**
 * n! exactly, on BigInt. A float holds 170! at most, and only its first 17
 * digits; past that every digit here is still right.
 */
import { scientificFromDigits } from './power';

/** 10,000! has 35,660 digits and takes a few tens of milliseconds; 50,000! takes most of a second. */
export const MAX_FACTORIAL = 10_000;

export interface FactorialResult {
  n: number;
  value: string;
  digits: number;
  trailingZeros: number;
  scientific: string;
}

export function factorial(text: string): FactorialResult {
  const cleaned = text.trim().replace(/[,\s_]/g, '');
  if (cleaned === '') throw new Error('Enter a whole number.');
  if (!/^[+-]?\d+$/.test(cleaned)) throw new Error(`"${text.trim()}" is not a whole number. Enter one such as 20.`);
  const big = BigInt(cleaned);
  if (big < 0n) throw new Error('Factorials are defined for whole numbers 0 or more.');
  if (big > BigInt(MAX_FACTORIAL)) {
    throw new Error(`This tool gives exact factorials up to 10,000!, which has 35,660 digits. ${big.toLocaleString('en')}! is larger than that.`);
  }
  const n = Number(big);
  let product = 1n;
  for (let i = 2n; i <= big; i++) product *= i;
  const value = product.toString();
  // Legendre: each multiple of 5 brings one factor of 5, each multiple of 25 a second, and so on; 2s are never short.
  let trailingZeros = 0;
  for (let p = 5; p <= n; p *= 5) trailingZeros += Math.floor(n / p);
  return { n, value, digits: value.length, trailingZeros, scientific: scientificFromDigits(value) };
}
