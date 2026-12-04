import { b64urlDecode } from './pem';
import { toBase64 } from './hash';
import { cryptoBytes } from '../generate/random';

/**
 * SSH keys in OpenSSH's own formats: the one-line public key that goes in
 * authorized_keys or a GitHub account, and the "openssh-key-v1" private key
 * file that ssh-keygen writes (PROTOCOL.key in the OpenSSH sources).
 *
 * The key material comes from WebCrypto; only the packaging is done here.
 * Private keys are written without a passphrase, because encrypting them needs
 * bcrypt_pbkdf, which WebCrypto does not have. `ssh-keygen -p -f <file>` adds
 * one afterwards.
 */

export type SshKeyType = 'ed25519' | 'rsa';

const enc = new TextEncoder();

function concat(...parts: Uint8Array[]): Uint8Array {
  const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0));
  let at = 0;
  for (const p of parts) {
    out.set(p, at);
    at += p.length;
  }
  return out;
}

const uint32 = (n: number) => {
  const b = new Uint8Array(4);
  new DataView(b.buffer).setUint32(0, n >>> 0);
  return b;
};

/** RFC 4251 "string": a 4-byte big-endian length, then the bytes. */
export const sshString = (b: Uint8Array | string) => {
  const bytes = typeof b === 'string' ? enc.encode(b) : b;
  return concat(uint32(bytes.length), bytes);
};

/** RFC 4251 "mpint": a positive big-endian integer, minimal, with a 0 byte in front if the top bit is set. */
export function mpint(b: Uint8Array): Uint8Array {
  let i = 0;
  while (i < b.length && b[i] === 0) i++;
  let v = b.subarray(i);
  if (v.length && v[0]! & 0x80) v = concat(Uint8Array.of(0), v);
  return sshString(v);
}

export interface SshKeyText {
  /** One line, e.g. "ssh-ed25519 AAAA... jane@laptop". */
  publicKey: string;
  /** The whole id_ed25519 or id_rsa file. */
  privateKey: string;
}

function build(type: string, publicBlob: Uint8Array, privateFields: Uint8Array, comment: string, checkint: number): SshKeyText {
  // A line break in the comment would split the public key line in two.
  comment = comment.replace(/\s+/g, ' ').trim();
  const check = uint32(checkint);
  let priv = concat(check, check, sshString(type), privateFields, sshString(comment));
  // Unencrypted keys are still padded to the 8-byte cipher block size, with 1, 2, 3...
  const pad = (8 - (priv.length % 8)) % 8;
  priv = concat(priv, Uint8Array.from({ length: pad }, (_, i) => i + 1));

  const file = concat(
    enc.encode('openssh-key-v1\0'),
    sshString('none'),
    sshString('none'),
    sshString(new Uint8Array(0)),
    uint32(1),
    sshString(publicBlob),
    sshString(priv),
  );
  const lines = toBase64(file).match(/.{1,70}/g) ?? [];
  const pub = `${type} ${toBase64(publicBlob)}${comment ? ` ${comment}` : ''}`;
  return {
    publicKey: pub,
    privateKey: `-----BEGIN OPENSSH PRIVATE KEY-----\n${lines.join('\n')}\n-----END OPENSSH PRIVATE KEY-----\n`,
  };
}

const randomCheckint = () => new DataView(cryptoBytes(4).buffer).getUint32(0);

/** An Ed25519 key from its 32-byte seed and 32-byte public key. */
export function ed25519Key(seed: Uint8Array, pub: Uint8Array, comment: string, checkint = randomCheckint()): SshKeyText {
  const blob = concat(sshString('ssh-ed25519'), sshString(pub));
  // OpenSSH stores the private key as seed || public key, 64 bytes.
  const fields = concat(sshString(pub), sshString(concat(seed, pub)));
  return build('ssh-ed25519', blob, fields, comment, checkint);
}

interface RsaParts {
  n: Uint8Array;
  e: Uint8Array;
  d: Uint8Array;
  p: Uint8Array;
  q: Uint8Array;
  /** q⁻¹ mod p, which JWK calls "qi". */
  iqmp: Uint8Array;
}

export function rsaKey(k: RsaParts, comment: string, checkint = randomCheckint()): SshKeyText {
  const blob = concat(sshString('ssh-rsa'), mpint(k.e), mpint(k.n));
  const fields = concat(mpint(k.n), mpint(k.e), mpint(k.d), mpint(k.iqmp), mpint(k.p), mpint(k.q));
  return build('ssh-rsa', blob, fields, comment, checkint);
}

export type SshKeyMaterial =
  | { type: 'ed25519'; seed: Uint8Array; pub: Uint8Array }
  | ({ type: 'rsa' } & RsaParts);

/**
 * Fresh key material, made by WebCrypto on this device. RSA defaults to 4096
 * bits, as GitHub suggests. Kept apart from the packaging so a page can change
 * the comment without making a new key.
 */
export async function sshKeyMaterial(type: SshKeyType, rsaBits = 4096): Promise<SshKeyMaterial> {
  const b = (s: string | undefined) => b64urlDecode(s!);
  if (type === 'ed25519') {
    const keys = (await crypto.subtle.generateKey({ name: 'Ed25519' }, true, ['sign', 'verify'])) as CryptoKeyPair;
    const j = await crypto.subtle.exportKey('jwk', keys.privateKey);
    return { type, seed: b(j.d), pub: b(j.x) };
  }
  const keys = await crypto.subtle.generateKey(
    { name: 'RSASSA-PKCS1-v1_5', modulusLength: rsaBits, publicExponent: new Uint8Array([1, 0, 1]), hash: 'SHA-256' },
    true,
    ['sign', 'verify'],
  );
  const j = await crypto.subtle.exportKey('jwk', keys.privateKey);
  return { type, n: b(j.n), e: b(j.e), d: b(j.d), p: b(j.p), q: b(j.q), iqmp: b(j.qi) };
}

export const packSshKey = (m: SshKeyMaterial, comment: string): SshKeyText =>
  m.type === 'ed25519' ? ed25519Key(m.seed, m.pub, comment) : rsaKey(m, comment);

export async function sshKeyPair(type: SshKeyType, comment: string, rsaBits = 4096): Promise<SshKeyText> {
  return packSshKey(await sshKeyMaterial(type, rsaBits), comment);
}

/** "SHA256:" and the unpadded Base64 of the key blob's SHA-256, as `ssh-keygen -l` prints it. */
export async function sshFingerprint(publicKeyLine: string): Promise<string> {
  const blob = Uint8Array.from(atob(publicKeyLine.trim().split(/\s+/)[1]!), (c) => c.charCodeAt(0));
  const h = new Uint8Array(await crypto.subtle.digest('SHA-256', blob));
  return `SHA256:${toBase64(h).replace(/=+$/, '')}`;
}
