/**
 * Is a number prime, what are its prime factors, and which primes sit either
 * side of it.
 *
 * Primality is Miller-Rabin with the first twelve primes as witnesses, which
 * has no false answers below 3.3 × 10^24, so for every number this tool
 * accepts it is a proof, not a guess. Factors come from trial division by
 * small numbers, then Pollard's rho (Brent's version) for what is left. Rho
 * needs about the square root of the smaller factor in steps, so capping the
 * input at 20 digits keeps the worst case, two 10-digit primes multiplied,
 * to a few tens of milliseconds.
 */

export const MAX_PRIME_DIGITS = 20;

export interface PrimeFactor {
  prime: bigint;
  power: number;
}

export interface PrimeCheck {
  n: bigint;
  prime: boolean;
  /** Empty for 0 and 1, which have no prime factorisation. */
  factors: PrimeFactor[];
  /** The largest prime below n, or null when there is none. */
  previous: bigint | null;
  next: bigint;
}

const WITNESSES = [2n, 3n, 5n, 7n, 11n, 13n, 17n, 19n, 23n, 29n, 31n, 37n];

function modPow(base: bigint, exp: bigint, mod: bigint): bigint {
  let result = 1n;
  base %= mod;
  while (exp > 0n) {
    if (exp & 1n) result = (result * base) % mod;
    base = (base * base) % mod;
    exp >>= 1n;
  }
  return result;
}

export function isPrime(n: bigint): boolean {
  if (n < 2n) return false;
  for (const p of WITNESSES) {
    if (n === p) return true;
    if (n % p === 0n) return false;
  }
  let d = n - 1n;
  let s = 0;
  while ((d & 1n) === 0n) {
    d >>= 1n;
    s++;
  }
  outer: for (const a of WITNESSES) {
    let x = modPow(a, d, n);
    if (x === 1n || x === n - 1n) continue;
    for (let i = 1; i < s; i++) {
      x = (x * x) % n;
      if (x === n - 1n) continue outer;
    }
    return false;
  }
  return true;
}

function gcd(a: bigint, b: bigint): bigint {
  while (b) [a, b] = [b, a % b];
  return a;
}

/** floor(sqrt(n)) by Newton's method, exact for any size. */
function isqrt(n: bigint): bigint {
  if (n < 2n) return n;
  let x = BigInt(Math.floor(Math.sqrt(Number(n))));
  while (x * x > n) x = (x + n / x) >> 1n;
  while ((x + 1n) * (x + 1n) <= n) x++;
  return x;
}

/** A non-trivial factor of an odd composite n. */
function rho(n: bigint): bigint {
  for (let c = 1n; ; c++) {
    const f = (v: bigint) => (v * v + c) % n;
    let y = 2n;
    let x = 2n;
    let ys = 2n;
    let g = 1n;
    let q = 1n;
    let r = 1n;
    const m = 128n;
    while (g === 1n) {
      x = y;
      for (let i = 0n; i < r; i++) y = f(y);
      // Brent: multiply many differences together and take one gcd per batch.
      for (let k = 0n; k < r && g === 1n; k += m) {
        ys = y;
        const steps = m < r - k ? m : r - k;
        for (let i = 0n; i < steps; i++) {
          y = f(y);
          q = (q * (x > y ? x - y : y - x)) % n;
        }
        g = gcd(q, n);
      }
      r *= 2n;
    }
    if (g === n) {
      // The batch overshot: step back through it one difference at a time.
      do {
        ys = f(ys);
        g = gcd(x > ys ? x - ys : ys - x, n);
      } while (g === 1n);
    }
    if (g !== n) return g;
  }
}

export function factorize(n: bigint): PrimeFactor[] {
  const found: bigint[] = [];
  let rest = n;
  for (let d = 2n; d < 1000n && d * d <= rest; d += d === 2n ? 1n : 2n) {
    while (rest % d === 0n) {
      found.push(d);
      rest /= d;
    }
  }
  const stack = rest > 1n ? [rest] : [];
  while (stack.length) {
    const m = stack.pop()!;
    if (isPrime(m)) {
      found.push(m);
      continue;
    }
    // Rho is slowest on p², where both factors are as large as they can be; a square root finds it at once.
    const root = isqrt(m);
    const d = root * root === m ? root : rho(m);
    stack.push(d, m / d);
  }
  found.sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));
  const factors: PrimeFactor[] = [];
  for (const p of found) {
    const last = factors[factors.length - 1];
    if (last && last.prime === p) last.power++;
    else factors.push({ prime: p, power: 1 });
  }
  return factors;
}

export function checkPrime(text: string): PrimeCheck {
  const cleaned = text.trim().replace(/[,\s_]/g, '');
  if (cleaned === '') throw new Error('Enter a whole number.');
  if (!/^[+-]?\d+$/.test(cleaned)) throw new Error(`"${text.trim()}" is not a whole number. Enter one such as 97.`);
  const n = BigInt(cleaned);
  if (n < 0n) throw new Error('Primes are whole numbers 2 or more, so enter a whole number 0 or more.');
  if (n.toString().length > MAX_PRIME_DIGITS) {
    throw new Error('This checker takes whole numbers up to 20 digits, so finding the factors always finishes in well under a second.');
  }
  let next = n + 1n;
  while (!isPrime(next)) next++;
  let previous: bigint | null = null;
  for (let p = n - 1n; p >= 2n; p--) {
    if (isPrime(p)) {
      previous = p;
      break;
    }
  }
  return { n, prime: isPrime(n), factors: n < 2n ? [] : factorize(n), previous, next };
}
