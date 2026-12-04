// @vitest-environment node
import { describe, it, expect } from 'vitest';
import { Md5, digestHex, hmacHex, md5Hex, parseChecksum, compareChecksum, toHex } from './hash';

const utf8 = (s: string) => new TextEncoder().encode(s);

describe('MD5 (RFC 1321 test suite)', () => {
  const cases: [string, string][] = [
    ['', 'd41d8cd98f00b204e9800998ecf8427e'],
    ['a', '0cc175b9c0f1b6a831c399e269772661'],
    ['abc', '900150983cd24fb0d6963f7d28e17f72'],
    ['message digest', 'f96b697d7cb7938d525a2f31aaf161d0'],
    ['abcdefghijklmnopqrstuvwxyz', 'c3fcd3d76192e4007dfb496cca67e13b'],
    ['ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789', 'd174ab98d277d9f5a5611c2c9f419d9f'],
    ['1234567890'.repeat(8), '57edf4a22be3c955ac49da2e2107b67a'],
  ];
  for (const [input, want] of cases) {
    it(`hashes "${input.slice(0, 20)}"`, () => expect(md5Hex(utf8(input))).toBe(want));
  }

  it('gives the same answer fed in uneven pieces as all at once', () => {
    const data = utf8('The quick brown fox jumps over the lazy dog'.repeat(37));
    const m = new Md5();
    for (let i = 0; i < data.length; i += 61) m.update(data.subarray(i, i + 61));
    expect(toHex(m.digest())).toBe(md5Hex(data));
  });
});

describe('SHA via WebCrypto', () => {
  it('matches the FIPS 180 examples for "abc"', async () => {
    expect(await digestHex('SHA-1', utf8('abc'))).toBe('a9993e364706816aba3e25717850c26c9cd0d89d');
    expect(await digestHex('SHA-256', utf8('abc'))).toBe(
      'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad',
    );
  });
});

describe('HMAC (RFC 4231 test case 2)', () => {
  it('signs with a text key', async () => {
    expect(await hmacHex('SHA-256', utf8('Jefe'), utf8('what do ya want for nothing?'))).toBe(
      '5bdcc146bf60754e6a042426089575c75a003f089d2739839dec58b964ec3843',
    );
    expect(await hmacHex('SHA-512', utf8('Jefe'), utf8('what do ya want for nothing?'))).toBe(
      '164b7a7bfcf819e2e395fbe73b56e0a387bd64222e831fd610270cd7ea2505549758bf75c05a994a6d034f65f8f0e6fdcaeab1a34d4a6b4b636e070a38bce737',
    );
  });

  it('accepts an empty key, which WebCrypto alone refuses', async () => {
    const { createHmac } = await import('node:crypto');
    const want = createHmac('sha256', Buffer.alloc(0)).update('abc').digest('hex');
    expect(await hmacHex('SHA-256', new Uint8Array(0), utf8('abc'))).toBe(want);
  });
});

describe('reading a pasted checksum', () => {
  const sha256 = 'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad';

  it('names the algorithm from the length of a bare hex digest', () => {
    expect(parseChecksum(sha256.toUpperCase())).toEqual({ algorithm: 'SHA-256', hex: sha256 });
    expect(parseChecksum('900150983cd24fb0d6963f7d28e17f72')?.algorithm).toBe('MD5');
  });

  it('reads the sha256sum, BSD and prefixed forms', () => {
    expect(parseChecksum(`${sha256}  ubuntu.iso`)?.hex).toBe(sha256);
    expect(parseChecksum(`SHA256 (ubuntu.iso) = ${sha256}`)?.hex).toBe(sha256);
    expect(parseChecksum(`sha256:${sha256}`)?.hex).toBe(sha256);
  });

  it('reads a Subresource Integrity value, which is Base64', () => {
    const sri = 'sha256-ungWv48Bz+pBQUDeXa4iI7ADYaOWF3qctBD/YfIAFa0=';
    expect(parseChecksum(sri)).toEqual({ algorithm: 'SHA-256', hex: sha256 });
  });

  it('returns null for something that is not a digest', () => {
    expect(parseChecksum('hello')).toBeNull();
    expect(parseChecksum('abc123')).toBeNull();
  });
});

describe('compareChecksum', () => {
  const results = { MD5: '900150983cd24fb0d6963f7d28e17f72', 'SHA-256': 'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad' };

  it('says which algorithm matched', () => {
    expect(compareChecksum('900150983CD24FB0D6963F7D28E17F72', results)).toEqual({ status: 'match', algorithm: 'MD5' });
  });

  it('says it differs, and which algorithm it was compared with', () => {
    const wrong = 'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ae';
    expect(compareChecksum(wrong, results)).toEqual({ status: 'mismatch', algorithm: 'SHA-256' });
  });

  it('says when the pasted text is not a checksum it can read', () => {
    expect(compareChecksum('not a hash', results)).toEqual({ status: 'unreadable' });
  });
});
