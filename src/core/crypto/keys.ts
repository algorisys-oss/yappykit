import { toPem } from './pem';

/**
 * Key pairs made with WebCrypto, written in the standard containers: the
 * public half as SPKI ("BEGIN PUBLIC KEY"), the private half as PKCS#8
 * ("BEGIN PRIVATE KEY"). Both are what OpenSSL, Node, Java, Go and the JWT
 * libraries read without conversion.
 *
 * The keys are made by the browser's own crypto and exist only in this page's
 * memory until someone copies or downloads them.
 */

export interface KeyPairText {
  publicPem: string;
  privatePem: string;
  publicJwk: JsonWebKey;
  privateJwk: JsonWebKey;
  /** The SPKI bytes, for a fingerprint. */
  spki: Uint8Array;
  keys: CryptoKeyPair;
}

export const RSA_SIZES = [2048, 3072, 4096] as const;
export type Curve = 'P-256' | 'P-384' | 'Ed25519';

async function text(keys: CryptoKeyPair): Promise<KeyPairText> {
  const [spki, pkcs8, publicJwk, privateJwk] = await Promise.all([
    crypto.subtle.exportKey('spki', keys.publicKey),
    crypto.subtle.exportKey('pkcs8', keys.privateKey),
    crypto.subtle.exportKey('jwk', keys.publicKey),
    crypto.subtle.exportKey('jwk', keys.privateKey),
  ]);
  // WebCrypto adds key_ops and ext; they describe this page's key object,
  // not the key, and other systems reject keys that carry them.
  const clean = ({ key_ops: _o, ext: _e, ...k }: JsonWebKey) => k;
  return {
    publicPem: toPem('PUBLIC KEY', new Uint8Array(spki)),
    privatePem: toPem('PRIVATE KEY', new Uint8Array(pkcs8)),
    publicJwk: clean(publicJwk),
    privateJwk: clean(privateJwk),
    spki: new Uint8Array(spki),
    keys,
  };
}

/**
 * An RSA pair with the usual public exponent, 65537.
 *
 * The algorithm WebCrypto is told about (PKCS#1 v1.5 signing) does not end up
 * in the exported key: SPKI and PKCS#8 store a plain RSA key, which can then be
 * used for RS256, PS256 or encryption alike.
 */
export async function generateRsaKeyPair(bits: number): Promise<KeyPairText> {
  if (!Number.isInteger(bits) || bits < 2048 || bits > 4096) {
    throw new RangeError('RSA keys here are 2048 to 4096 bits. Below 2048 is no longer considered safe.');
  }
  const keys = await crypto.subtle.generateKey(
    { name: 'RSASSA-PKCS1-v1_5', modulusLength: bits, publicExponent: new Uint8Array([1, 0, 1]), hash: 'SHA-256' },
    true,
    ['sign', 'verify'],
  );
  return text(keys);
}

export async function generateKeyPair(curve: Curve): Promise<KeyPairText> {
  const keys =
    curve === 'Ed25519'
      ? ((await crypto.subtle.generateKey({ name: 'Ed25519' }, true, ['sign', 'verify'])) as CryptoKeyPair)
      : await crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: curve }, true, ['sign', 'verify']);
  return text(keys);
}

/** SHA-256 of the SPKI bytes, written as colon-separated hex: how certificates and pinning lists show it. */
export async function spkiFingerprint(spki: Uint8Array): Promise<string> {
  const h = new Uint8Array(await crypto.subtle.digest('SHA-256', new Uint8Array(spki)));
  return Array.from(h, (x) => x.toString(16).padStart(2, '0')).join(':');
}
