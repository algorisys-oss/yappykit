// @vitest-environment node
import { describe, it, expect } from 'vitest';
import { createPublicKey, verify as nodeVerify } from 'node:crypto';
import { decodeJwt, signJwt, timeClaims, verifyJwt, JwtError, JWT_ALGORITHMS, secretBytes } from './jwt';
import { generateKeyPair, generateRsaKeyPair } from './keys';
import { b64urlDecode } from './pem';

// RFC 7515 appendix A.1: an HS256 JWS and the key that signed it.
const RFC_TOKEN =
  'eyJ0eXAiOiJKV1QiLA0KICJhbGciOiJIUzI1NiJ9.eyJpc3MiOiJqb2UiLA0KICJleHAiOjEzMDA4MTkzODAsDQogImh0dHA6Ly9leGFtcGxlLmNvbS9pc19yb290Ijp0cnVlfQ.dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk';
const RFC_KEY = 'AyM1SysPpbyDfgZld3umj1qzKObwVMkoqQ-EstJQLr_T-1qS0gZH75aKtMN3Yj0iPS4hcgUuTwjAzZr1Z9CAow';

// The example every JWT tutorial uses.
const DEMO =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwiaWF0IjoxNTE2MjM5MDIyfQ.SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c';

describe('decodeJwt', () => {
  it('reads the header and claims of the RFC example', () => {
    const d = decodeJwt(RFC_TOKEN);
    expect(d.header).toEqual({ typ: 'JWT', alg: 'HS256' });
    expect(d.payload).toEqual({ iss: 'joe', exp: 1300819380, 'http://example.com/is_root': true });
    expect(d.signature).toHaveLength(32);
  });

  it('forgives a Bearer prefix and surrounding space', () => {
    expect(decodeJwt(`  Bearer ${DEMO}\n`).payload).toMatchObject({ name: 'John Doe' });
  });

  it('says which part is broken and how', () => {
    expect(() => decodeJwt('abc')).toThrow(JwtError);
    expect(() => decodeJwt('abc')).toThrow(/three parts/);
    expect(() => decodeJwt('a.b.c.d.e')).toThrow(/encrypted/);
    expect(() => decodeJwt('e$J.e30.')).toThrow(/header/);
    expect(() => decodeJwt('eyJhbGciOiJIUzI1NiJ9.bm90IGpzb24.')).toThrow(/claims.*JSON/);
  });
});

describe('timeClaims', () => {
  it('turns exp, iat and nbf into dates and says whether the token is live', () => {
    const now = 1300819380_000 + 60_000;
    const t = timeClaims({ exp: 1300819380, iat: 1300819000 }, now);
    expect(t.claims.map((c) => [c.name, c.date.toISOString()])).toEqual([
      ['exp', '2011-03-22T18:43:00.000Z'],
      ['iat', '2011-03-22T18:36:40.000Z'],
    ]);
    expect(t.status).toBe('expired');
    expect(timeClaims({ exp: 2000000000 }, now).status).toBe('valid');
    expect(timeClaims({ nbf: 2000000000 }, now).status).toBe('not-yet');
    expect(timeClaims({}, now).status).toBe('no-expiry');
  });

  it('ignores a time claim that is not a number rather than showing a wrong date', () => {
    expect(timeClaims({ exp: 'tomorrow' }, 0).claims).toEqual([]);
  });
});

describe('verifyJwt with a shared secret', () => {
  it('verifies the RFC example with its Base64url key', async () => {
    expect(await verifyJwt(RFC_TOKEN, { secret: secretBytes(RFC_KEY, 'base64url') })).toBe(true);
  });

  it('verifies the tutorial example with its text secret, and fails with another', async () => {
    expect(await verifyJwt(DEMO, { secret: secretBytes('your-256-bit-secret', 'text') })).toBe(true);
    expect(await verifyJwt(DEMO, { secret: secretBytes('wrong', 'text') })).toBe(false);
  });

  it('refuses an unsigned token instead of calling it valid', async () => {
    const none = 'eyJhbGciOiJub25lIn0.eyJzdWIiOiJ4In0.';
    await expect(verifyJwt(none, { secret: new Uint8Array(1) })).rejects.toThrow(/not signed/);
  });
});

describe('signJwt', () => {
  it('reproduces the tutorial token byte for byte', async () => {
    const token = await signJwt(
      { alg: 'HS256', typ: 'JWT' },
      { sub: '1234567890', name: 'John Doe', iat: 1516239022 },
      { secret: secretBytes('your-256-bit-secret', 'text') },
    );
    expect(token).toBe(DEMO);
  });

  it('signs with every asymmetric algorithm so that Node verifies it', async () => {
    const rsa = await generateRsaKeyPair(2048);
    const p256 = await generateKeyPair('P-256');
    const p384 = await generateKeyPair('P-384');
    const ed = await generateKeyPair('Ed25519');
    const cases = [
      { alg: 'RS256', kp: rsa, node: 'sha256', opts: {} },
      { alg: 'RS512', kp: rsa, node: 'sha512', opts: {} },
      { alg: 'PS256', kp: rsa, node: 'sha256', opts: { padding: 6, saltLength: 32 } },
      { alg: 'ES256', kp: p256, node: 'sha256', opts: { dsaEncoding: 'ieee-p1363' } },
      { alg: 'ES384', kp: p384, node: 'sha384', opts: { dsaEncoding: 'ieee-p1363' } },
      { alg: 'EdDSA', kp: ed, node: null, opts: {} },
    ] as const;
    for (const c of cases) {
      const token = await signJwt({ alg: c.alg, typ: 'JWT' }, { sub: 'x' }, { pem: c.kp.privatePem });
      const [h, p, s] = token.split('.');
      const ok = nodeVerify(
        c.node,
        new TextEncoder().encode(`${h}.${p}`),
        { key: createPublicKey(c.kp.publicPem), ...c.opts } as Parameters<typeof nodeVerify>[2],
        b64urlDecode(s!),
      );
      expect(ok, c.alg).toBe(true);
      expect(await verifyJwt(token, { pem: c.kp.publicPem }), c.alg).toBe(true);
    }
  });

  it('says when the key does not suit the algorithm', async () => {
    const ec = await generateKeyPair('P-256');
    await expect(signJwt({ alg: 'RS256' }, {}, { pem: ec.privatePem })).rejects.toThrow(/RS256.*RSA/);
    await expect(signJwt({ alg: 'HS256' }, {}, { pem: ec.privatePem })).rejects.toThrow(/secret/);
  });

  it('refuses an algorithm it does not implement rather than guessing a curve', async () => {
    await expect(signJwt({ alg: 'ES512' }, {}, { secret: new Uint8Array(1) })).rejects.toThrow(/ES512/);
  });

  it('lists the algorithms it can sign with', () => {
    expect(JWT_ALGORITHMS).toEqual(['HS256', 'HS384', 'HS512', 'RS256', 'RS384', 'RS512', 'PS256', 'PS384', 'PS512', 'ES256', 'ES384', 'EdDSA']);
  });
});
