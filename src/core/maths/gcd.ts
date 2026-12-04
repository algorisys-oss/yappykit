/**
 * Greatest common divisor and least common multiple of a list of whole
 * numbers, exact on BigInt, with Euclid's divisions written out for a pair.
 * Signs are dropped: divisors are counted as positive.
 */
import { readWholeList } from './whole';

export interface EuclidStep {
  a: bigint;
  b: bigint;
  quotient: bigint;
  remainder: bigint;
}

export interface GcdLcm {
  numbers: bigint[];
  gcd: bigint;
  lcm: bigint;
  /** True when the only divisor all the numbers share is 1. */
  coprime: boolean;
}

const abs = (x: bigint) => (x < 0n ? -x : x);

export function gcd(a: bigint, b: bigint): bigint {
  a = abs(a);
  b = abs(b);
  while (b) [a, b] = [b, a % b];
  return a;
}

export function lcm(a: bigint, b: bigint): bigint {
  if (a === 0n || b === 0n) return 0n;
  return abs((a / gcd(a, b)) * b);
}

export function gcdLcm(text: string): GcdLcm {
  const numbers = readWholeList(text);
  if (numbers.length < 2) throw new Error('Enter at least two whole numbers.');
  if (numbers.every((x) => x === 0n)) throw new Error('There is no greatest common divisor when every number is 0: every whole number divides 0.');
  const g = numbers.reduce(gcd);
  const l = numbers.reduce(lcm);
  return { numbers, gcd: g, lcm: l, coprime: g === 1n };
}

export function euclidSteps(x: bigint, y: bigint): EuclidStep[] {
  let a = abs(x);
  let b = abs(y);
  if (b > a) [a, b] = [b, a];
  const steps: EuclidStep[] = [];
  while (b !== 0n) {
    const step = { a, b, quotient: a / b, remainder: a % b };
    steps.push(step);
    [a, b] = [b, step.remainder];
  }
  return steps;
}
