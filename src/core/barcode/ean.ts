/**
 * The retail barcodes on products: EAN-13, EAN-8 and UPC-A.
 *
 * All three end in a GS1 mod-10 check digit, so a number can arrive with it or
 * without it. Without it, this adds it; with it, this checks it and says what
 * it should be, because a wrong check digit is the usual typo that makes a
 * till refuse a code. The bar patterns are the GS1 General Specifications'
 * L, G and R sets.
 */

export type RetailKind = 'ean13' | 'ean8' | 'upca';

export const RETAIL: Record<RetailKind, { name: string; length: number }> = {
  ean13: { name: 'EAN-13', length: 13 },
  ean8: { name: 'EAN-8', length: 8 },
  upca: { name: 'UPC-A', length: 12 },
};

const L = ['0001101', '0011001', '0010011', '0111101', '0100011', '0110001', '0101111', '0111011', '0110111', '0001011'];
const R = L.map((p) => [...p].map((b) => (b === '1' ? '0' : '1')).join(''));
const G = R.map((p) => [...p].reverse().join(''));
/** For EAN-13 the first digit is not drawn as bars: it picks L or G for each of the next six. */
const PARITY = ['LLLLLL', 'LLGLGG', 'LLGGLG', 'LLGGGL', 'LGLLGG', 'LGGLLG', 'LGGGLL', 'LGLGLG', 'LGLGGL', 'LGGLGL'];

/** The check digit for the digits before it: weights 3, 1, 3, ... from the right. */
export function gs1CheckDigit(body: string): number {
  let sum = 0;
  for (let i = 0; i < body.length; i++) sum += Number(body[body.length - 1 - i]) * (i % 2 === 0 ? 3 : 1);
  return (10 - (sum % 10)) % 10;
}

export interface RetailCode {
  /** Every digit, check digit included. */
  digits: string;
  check: number;
  /** True when the check digit was computed here rather than typed. */
  added: boolean;
}

export function readRetailCode(input: string, kind: RetailKind): RetailCode {
  const { name, length } = RETAIL[kind];
  const an = kind === 'upca' ? 'A' : 'An';
  const raw = input.replace(/[\s-]/g, '');
  if (!/^\d*$/.test(raw)) throw new Error(`${an} ${name} number is digits only. Remove the letters or symbols.`);
  if (raw.length !== length && raw.length !== length - 1)
    throw new Error(`${an} ${name} number has ${length - 1} or ${length} digits (with the check digit). This has ${raw.length}.`);
  const body = raw.slice(0, length - 1);
  const check = gs1CheckDigit(body);
  if (raw.length === length - 1) return { digits: body + check, check, added: true };
  const typed = Number(raw[length - 1]);
  if (typed !== check)
    throw new Error(`The check digit is ${typed}, but for ${body} it should be ${check}. Check the number for a typo, or leave the last digit off and it is added for you.`);
  return { digits: raw, check, added: false };
}

/** The bars for a full, already checked number: '1' dark, '0' light, guards included, no quiet zone. */
export function retailModules(digits: string, kind: RetailKind): string {
  const d = [...digits].map(Number);
  if (kind === 'upca') return retailModules(`0${digits}`, 'ean13');
  if (kind === 'ean8') {
    return '101' + d.slice(0, 4).map((n) => L[n]).join('') + '01010' + d.slice(4).map((n) => R[n]).join('') + '101';
  }
  const parity = PARITY[d[0]!]!;
  const left = d.slice(1, 7).map((n, i) => (parity[i] === 'L' ? L[n] : G[n])).join('');
  return '101' + left + '01010' + d.slice(7).map((n) => R[n]).join('') + '101';
}
