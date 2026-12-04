// @vitest-environment node
import { describe, it, expect } from 'vitest';
import { createPublicKey, createPrivateKey, createSign, createVerify } from 'node:crypto';
import { b64urlDecode, b64urlEncode, fromPem, toPem, PemError } from './pem';
import { detectCapabilities, probeEd25519 } from '@core/capability';
import { generateKeyPair, generateRsaKeyPair, spkiFingerprint } from './keys';

describe('PEM', () => {
  it('wraps DER in 64-character Base64 lines between labelled armour', () => {
    const der = Uint8Array.from({ length: 100 }, (_, i) => i);
    const pem = toPem('PUBLIC KEY', der);
    const lines = pem.trim().split('\n');
    expect(lines[0]).toBe('-----BEGIN PUBLIC KEY-----');
    expect(lines.at(-1)).toBe('-----END PUBLIC KEY-----');
    expect(lines[1]).toHaveLength(64);
    expect(fromPem(pem)).toEqual({ label: 'PUBLIC KEY', der });
  });

  it('reads PEM pasted with Windows line ends and stray spaces', () => {
    const pem = toPem('PRIVATE KEY', Uint8Array.of(1, 2, 3)).replace(/\n/g, '\r\n  ');
    expect(fromPem(pem).der).toEqual(Uint8Array.of(1, 2, 3));
  });

  it('says what it found when the text is not PEM', () => {
    expect(() => fromPem('hello')).toThrow(PemError);
    expect(() => fromPem('-----BEGIN X-----\nAAA\n-----END Y-----')).toThrow(/BEGIN X.*END Y/);
  });
});

describe('Base64url', () => {
  it('round-trips bytes without padding', () => {
    const b = Uint8Array.of(0xfb, 0xff, 0xbf, 0x01);
    expect(b64urlEncode(b)).toBe('-_-_AQ');
    expect(b64urlDecode('-_-_AQ')).toEqual(b);
  });
});

describe('RSA key pairs', () => {
  it('makes a key of the size asked for, in PEM that OpenSSL-compatible tools read', async () => {
    const kp = await generateRsaKeyPair(2048);
    expect(kp.publicPem).toMatch(/^-----BEGIN PUBLIC KEY-----\n/);
    expect(kp.privatePem).toMatch(/^-----BEGIN PRIVATE KEY-----\n/);

    const pub = createPublicKey(kp.publicPem);
    const priv = createPrivateKey(kp.privatePem);
    expect(pub.asymmetricKeyType).toBe('rsa');
    expect(pub.asymmetricKeyDetails?.modulusLength).toBe(2048);
    expect(pub.asymmetricKeyDetails?.publicExponent).toBe(65537n);

    // The two halves really are a pair.
    const sig = createSign('sha256').update('hello').sign(priv);
    expect(createVerify('sha256').update('hello').verify(pub, sig)).toBe(true);
  });

  it('refuses a size below 2048 bits', async () => {
    await expect(generateRsaKeyPair(1024)).rejects.toThrow(/2048/);
  });
});

describe('elliptic-curve key pairs', () => {
  for (const curve of ['P-256', 'P-384'] as const) {
    it(`makes a ${curve} pair Node reads as that curve`, async () => {
      const kp = await generateKeyPair(curve);
      const pub = createPublicKey(kp.publicPem);
      expect(pub.asymmetricKeyType).toBe('ec');
      expect(pub.asymmetricKeyDetails?.namedCurve).toBe(curve === 'P-256' ? 'prime256v1' : 'secp384r1');
      expect(kp.publicJwk).toMatchObject({ kty: 'EC', crv: curve });
      expect(kp.publicJwk).not.toHaveProperty('d');
      expect(kp.privateJwk).toHaveProperty('d');
    });
  }

  it('makes an Ed25519 pair where the runtime supports it', async () => {
    expect(detectCapabilities().ed25519).toBe(false);
    expect(await probeEd25519()).toBe(true);
    // Remembered, so the synchronous gate agrees from now on.
    expect(detectCapabilities().ed25519).toBe(true);
    const kp = await generateKeyPair('Ed25519');
    expect(createPublicKey(kp.publicPem).asymmetricKeyType).toBe('ed25519');
    expect(kp.publicJwk).toMatchObject({ kty: 'OKP', crv: 'Ed25519' });
  });
});

describe('spkiFingerprint', () => {
  it('is the SHA-256 of the public key DER, as hex pairs', async () => {
    const der = Uint8Array.from([1, 2, 3]);
    // sha256(01 02 03)
    expect(await spkiFingerprint(der)).toBe(
      '03:90:58:c6:f2:c0:cb:49:2c:53:3b:0a:4d:14:ef:77:cc:0f:78:ab:cc:ce:d5:28:7d:84:a1:a2:01:1c:fb:81',
    );
  });
});
