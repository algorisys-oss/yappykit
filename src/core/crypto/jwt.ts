import { b64urlDecode, b64urlEncode, fromPem, PemError } from './pem';

/**
 * JSON Web Tokens (RFC 7519) in their signed, compact form (RFC 7515): three
 * Base64url parts, header.claims.signature, where the signature covers the
 * first two exactly as written.
 */

export class JwtError extends Error {
  override name = 'JwtError';
}

export const JWT_ALGORITHMS = ['HS256', 'HS384', 'HS512', 'RS256', 'RS384', 'RS512', 'PS256', 'PS384', 'PS512', 'ES256', 'ES384', 'EdDSA'] as const;
export type JwtAlgorithm = (typeof JWT_ALGORITHMS)[number];

type Family = 'HS' | 'RS' | 'PS' | 'ES' | 'EdDSA';

interface Spec {
  family: Family;
  hash: 'SHA-256' | 'SHA-384' | 'SHA-512';
  /** What WebCrypto calls the key, to import it. */
  importAlg: AlgorithmIdentifier | RsaHashedImportParams | EcKeyImportParams | HmacImportParams;
  /** What WebCrypto calls the signature, to sign and verify. */
  signAlg: AlgorithmIdentifier | RsaPssParams | EcdsaParams;
  keyName: string;
}

function spec(alg: string): Spec {
  if (!(JWT_ALGORITHMS as readonly string[]).includes(alg)) {
    throw new JwtError(`"${alg}" is not an algorithm this tool can check. It handles ${JWT_ALGORITHMS.join(', ')}.`);
  }
  const family = alg.slice(0, 2);
  const hash = `SHA-${alg.slice(2)}` as Spec['hash'];
  switch (family) {
    case 'HS':
      return { family: 'HS', hash, importAlg: { name: 'HMAC', hash }, signAlg: 'HMAC', keyName: 'a shared secret' };
    case 'RS':
      return { family: 'RS', hash, importAlg: { name: 'RSASSA-PKCS1-v1_5', hash }, signAlg: 'RSASSA-PKCS1-v1_5', keyName: 'an RSA key' };
    case 'PS':
      // RFC 7518 3.5: the salt is as long as the hash.
      return { family: 'PS', hash, importAlg: { name: 'RSA-PSS', hash }, signAlg: { name: 'RSA-PSS', saltLength: Number(alg.slice(2)) / 8 }, keyName: 'an RSA key' };
    case 'ES': {
      const namedCurve = alg === 'ES256' ? 'P-256' : 'P-384';
      return { family: 'ES', hash, importAlg: { name: 'ECDSA', namedCurve }, signAlg: { name: 'ECDSA', hash }, keyName: `an EC key on curve ${namedCurve}` };
    }
    case 'Ed':
      return { family: 'EdDSA', hash: 'SHA-512', importAlg: { name: 'Ed25519' }, signAlg: { name: 'Ed25519' }, keyName: 'an Ed25519 key' };
  }
  throw new JwtError(`"${alg}" is not an algorithm this tool can check.`);
}

export interface DecodedJwt {
  header: Record<string, unknown>;
  payload: Record<string, unknown>;
  signature: Uint8Array;
  /** header.payload exactly as written: the bytes the signature covers. */
  signingInput: string;
}

const utf8 = new TextDecoder('utf-8', { fatal: true });

function part(s: string, name: string): Record<string, unknown> {
  let bytes: Uint8Array;
  try {
    bytes = b64urlDecode(s);
  } catch {
    throw new JwtError(`The ${name} is not valid Base64url, so this is not a JWT or it was cut short.`);
  }
  let value: unknown;
  try {
    value = JSON.parse(utf8.decode(bytes));
  } catch {
    throw new JwtError(`The ${name} decodes, but not to JSON. A JWT's ${name} is always a JSON object.`);
  }
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    throw new JwtError(`The ${name} is JSON but not an object.`);
  }
  return value as Record<string, unknown>;
}

export function decodeJwt(input: string): DecodedJwt {
  const token = input.trim().replace(/^Bearer\s+/i, '');
  const parts = token.split('.');
  if (parts.length === 5) {
    throw new JwtError('This token has five parts, so it is encrypted (JWE). Its claims cannot be read without the decryption key.');
  }
  if (parts.length !== 3) {
    throw new JwtError(`A JWT has three parts separated by dots; this has ${parts.length}.`);
  }
  const header = part(parts[0]!, 'header');
  const payload = part(parts[1]!, 'claims');
  let signature: Uint8Array;
  try {
    signature = b64urlDecode(parts[2]!);
  } catch {
    throw new JwtError('The signature is not valid Base64url.');
  }
  return { header, payload, signature, signingInput: `${parts[0]}.${parts[1]}` };
}

export interface TimeClaim {
  name: 'exp' | 'iat' | 'nbf';
  label: string;
  date: Date;
}

export type TokenStatus = 'valid' | 'expired' | 'not-yet' | 'no-expiry';

const TIME_LABELS = { exp: 'Expires', iat: 'Issued', nbf: 'Not valid before' } as const;

/** exp, iat and nbf as dates (they are seconds, not milliseconds), and what they mean right now. */
export function timeClaims(payload: Record<string, unknown>, now: number): { claims: TimeClaim[]; status: TokenStatus } {
  const claims: TimeClaim[] = [];
  for (const name of ['exp', 'iat', 'nbf'] as const) {
    const v = payload[name];
    if (typeof v === 'number' && Number.isFinite(v)) claims.push({ name, label: TIME_LABELS[name], date: new Date(v * 1000) });
  }
  const exp = payload.exp;
  const nbf = payload.nbf;
  let status: TokenStatus = typeof exp === 'number' ? 'valid' : 'no-expiry';
  if (typeof nbf === 'number' && nbf * 1000 > now) status = 'not-yet';
  else if (typeof exp === 'number' && exp * 1000 <= now) status = 'expired';
  return { claims, status };
}

export type SecretEncoding = 'text' | 'base64' | 'base64url';

export function secretBytes(secret: string, encoding: SecretEncoding): Uint8Array {
  if (encoding === 'text') return new TextEncoder().encode(secret);
  const s = secret.trim().replace(/\s+/g, '');
  try {
    return b64urlDecode(s.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''));
  } catch {
    throw new JwtError('The secret is not valid Base64. Switch the secret to Text if it is a plain password.');
  }
}

/** A shared secret for HS*, or a PEM key: PKCS#8 private to sign, SPKI public to verify. */
export type JwtKey = { secret: Uint8Array } | { pem: string };

async function importFor(s: Spec, alg: string, key: JwtKey, use: 'sign' | 'verify'): Promise<CryptoKey> {
  if (s.family === 'HS') {
    if (!('secret' in key)) throw new JwtError(`${alg} signs with a shared secret, not a key file.`);
    const raw = key.secret.length ? new Uint8Array(key.secret) : new Uint8Array(1);
    return crypto.subtle.importKey('raw', raw, s.importAlg, false, [use]);
  }
  if (!('pem' in key)) throw new JwtError(`${alg} needs ${s.keyName} in PEM form, not a shared secret.`);
  let der: Uint8Array;
  let label: string;
  try {
    ({ der, label } = fromPem(key.pem));
  } catch (err) {
    throw new JwtError(err instanceof PemError ? err.message : 'The key could not be read.');
  }
  const format = use === 'sign' ? 'pkcs8' : 'spki';
  const want = use === 'sign' ? 'PRIVATE KEY' : 'PUBLIC KEY';
  if (label !== want) {
    const hint = label.includes('RSA') ? ' This is the older PKCS#1 form; convert it with: openssl pkcs8 -topk8 -nocrypt' : '';
    throw new JwtError(`To ${use} with ${alg}, paste a key that starts with BEGIN ${want}. This one is BEGIN ${label}.${hint}`);
  }
  try {
    return await crypto.subtle.importKey(format, new Uint8Array(der), s.importAlg, false, [use]);
  } catch {
    throw new JwtError(`${alg} needs ${s.keyName}, and this key is not one.`);
  }
}

export async function signJwt(header: Record<string, unknown>, payload: Record<string, unknown>, key: JwtKey): Promise<string> {
  const alg = String(header.alg ?? '');
  const s = spec(alg);
  const enc = (o: unknown) => b64urlEncode(new TextEncoder().encode(JSON.stringify(o)));
  const input = `${enc(header)}.${enc(payload)}`;
  const k = await importFor(s, alg, key, 'sign');
  const sig = new Uint8Array(await crypto.subtle.sign(s.signAlg, k, new TextEncoder().encode(input)));
  // WebCrypto's ECDSA signature is already r || s, the form JWS uses (RFC 7518 3.4).
  return `${input}.${b64urlEncode(sig)}`;
}

export async function verifyJwt(token: string, key: JwtKey): Promise<boolean> {
  const d = decodeJwt(token);
  const alg = String(d.header.alg ?? '');
  if (alg.toLowerCase() === 'none') {
    throw new JwtError('This token is not signed (alg is "none"). Anyone could have written it, so there is nothing to verify.');
  }
  const s = spec(alg);
  const k = await importFor(s, alg, key, 'verify');
  return crypto.subtle.verify(s.signAlg, k, new Uint8Array(d.signature), new TextEncoder().encode(d.signingInput));
}
