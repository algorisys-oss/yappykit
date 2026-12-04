import { describe, it, expect } from 'vitest';
import { isPrime, factorize, checkPrime, MAX_PRIME_DIGITS } from './primes';

describe('isPrime', () => {
  it('knows the small cases', () => {
    expect([0n, 1n, 2n, 3n, 4n, 9n, 97n, 91n].map(isPrime)).toEqual([false, false, true, true, false, false, true, false]);
  });
  it('agrees with a sieve up to 10,000', () => {
    const sieve = new Array(10_001).fill(true);
    sieve[0] = sieve[1] = false;
    for (let i = 2; i * i <= 10_000; i++) if (sieve[i]) for (let j = i * i; j <= 10_000; j += i) sieve[j] = false;
    for (let n = 0; n <= 10_000; n++) expect(isPrime(BigInt(n))).toBe(sieve[n]);
  });
  it('is not fooled by Carmichael numbers or strong pseudoprimes', () => {
    for (const n of [561n, 1105n, 41041n, 3215031751n, 3825123056546413051n]) expect(isPrime(n)).toBe(false);
  });
  it('recognises large primes', () => {
    for (const n of [2147483647n, 1000000007n, 999999999999989n, 18446744073709551557n]) expect(isPrime(n)).toBe(true);
  });
});

describe('factorize', () => {
  it('gives prime powers in order', () => {
    expect(factorize(360n)).toEqual([{ prime: 2n, power: 3 }, { prime: 3n, power: 2 }, { prime: 5n, power: 1 }]);
  });
  it('splits a product of two large primes quickly', () => {
    const t = performance.now();
    expect(factorize(4294967291n * 4294967279n)).toEqual([{ prime: 4294967279n, power: 1 }, { prime: 4294967291n, power: 1 }]);
    expect(factorize(9999999967n * 9999999943n)).toEqual([{ prime: 9999999943n, power: 1 }, { prime: 9999999967n, power: 1 }]);
    expect(factorize(9999999967n ** 2n)).toEqual([{ prime: 9999999967n, power: 2 }]);
    expect(performance.now() - t).toBeLessThan(500);
  });
  it('multiplies back to the number', () => {
    for (const n of [2n ** 64n - 1n, 600851475143n, 1234567890123456789n]) {
      expect(factorize(n).reduce((p, f) => p * f.prime ** BigInt(f.power), 1n)).toBe(n);
    }
  });
});

describe('checkPrime', () => {
  it('reports a composite number with its factors and neighbours', () => {
    const r = checkPrime('91');
    expect(r.prime).toBe(false);
    expect(r.factors).toEqual([{ prime: 7n, power: 1 }, { prime: 13n, power: 1 }]);
    expect(r.previous).toBe(89n);
    expect(r.next).toBe(97n);
  });
  it('reports a prime with its neighbours', () => {
    expect(checkPrime('97')).toMatchObject({ prime: true, previous: 89n, next: 101n });
  });
  it('has no previous prime below 3', () => {
    expect(checkPrime('2').previous).toBeNull();
    expect(checkPrime('1')).toMatchObject({ prime: false, previous: null, next: 2n, factors: [] });
  });
  it('explains 0, 1 and negatives', () => {
    expect(() => checkPrime('-7')).toThrow(/0 or more/);
    expect(checkPrime('0').prime).toBe(false);
  });
  it('caps the size with an honest message', () => {
    expect(checkPrime('9'.repeat(MAX_PRIME_DIGITS)).prime).toBe(false);
    expect(() => checkPrime('1' + '0'.repeat(MAX_PRIME_DIGITS))).toThrow(/up to 20 digits/);
  });
});
