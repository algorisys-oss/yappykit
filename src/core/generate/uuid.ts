import { cryptoBytes, type RandomBytes } from './random';

/** RFC 9562 UUIDs. Version 4 is all random; version 7 starts with the time, so it sorts. */

const hex = (b: Uint8Array) => Array.from(b, (x) => x.toString(16).padStart(2, '0')).join('');

const text = (b: Uint8Array) => {
  const h = hex(b);
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
};

/** 122 random bits, plus the 4 version bits and the 2 variant bits. */
export function uuidV4(bytes: RandomBytes = cryptoBytes): string {
  const b = bytes(16);
  b[6] = (b[6]! & 0x0f) | 0x40;
  b[8] = (b[8]! & 0x3f) | 0x80;
  return text(b);
}

const RAND_BITS = 74n;
const RAND_MAX = (1n << RAND_BITS) - 1n;

/**
 * A version 7 generator: 48 bits of Unix time in milliseconds, then 74 random
 * bits around the version and variant.
 *
 * It keeps the last value it made. Two IDs in the same millisecond, or a clock
 * that steps back, would otherwise sort in random order; instead the random
 * part of the previous ID is incremented (RFC 9562 section 6.2, method 2), so a
 * bulk list comes out already sorted and still unguessable.
 */
export function createUuidV7(now: () => number = Date.now, bytes: RandomBytes = cryptoBytes): () => string {
  let lastMs = -1;
  let lastRand = 0n;
  return () => {
    let ms = now();
    let rand: bigint;
    if (ms <= lastMs) {
      ms = lastMs;
      rand = lastRand + 1n;
      if (rand > RAND_MAX) {
        ms += 1;
        rand = 0n;
      }
    } else {
      const r = bytes(10);
      let v = 0n;
      for (const x of r) v = (v << 8n) | BigInt(x);
      // 80 bits drawn; keep 12 for rand_a and 62 for rand_b.
      rand = (((v >> 64n) & 0xfffn) << 62n) | (v & ((1n << 62n) - 1n));
    }
    lastMs = ms;
    lastRand = rand;

    const b = new Uint8Array(16);
    let t = BigInt(ms);
    for (let i = 5; i >= 0; i--) {
      b[i] = Number(t & 0xffn);
      t >>= 8n;
    }
    const randA = rand >> 62n;
    let randB = rand & ((1n << 62n) - 1n);
    b[6] = 0x70 | Number(randA >> 8n);
    b[7] = Number(randA & 0xffn);
    for (let i = 15; i >= 9; i--) {
      b[i] = Number(randB & 0xffn);
      randB >>= 8n;
    }
    b[8] = 0x80 | Number(randB & 0x3fn);
    return text(b);
  };
}

/** The Unix time in milliseconds a version 7 UUID was made at. */
export function uuidV7Time(id: string): number {
  return parseInt(id.replace(/-/g, '').slice(0, 12), 16);
}

export interface UuidFormat {
  uppercase?: boolean;
  hyphens?: boolean;
  braces?: boolean;
}

export function formatUuid(id: string, f: UuidFormat): string {
  let s = f.hyphens === false ? id.replace(/-/g, '') : id;
  if (f.uppercase) s = s.toUpperCase();
  return f.braces ? `{${s}}` : s;
}
