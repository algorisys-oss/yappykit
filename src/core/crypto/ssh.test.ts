// @vitest-environment node
import { describe, it, expect } from 'vitest';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { ed25519Key, mpint, sshFingerprint, sshKeyPair } from './ssh';

const hex = (s: string) => Uint8Array.from(s.match(/../g)!.map((h) => parseInt(h, 16)));

// A throwaway key made with `ssh-keygen -t ed25519 -N '' -C jane@laptop`,
// taken apart into the values that went into it. Rebuilding the file from them
// must give back what ssh-keygen wrote, byte for byte.
const SEED = '9e983255e743b3b33f9311f5c776dd2640d4513a40f80fd5cb6ae92fd46c745e';
const PUB = '11c32136f07cbef81d657174e6f799efc8e198131288b0fb4430e0313d56e51a';
const CHECKINT = 0xf723a201;
const SSH_KEYGEN_PUBLIC = 'ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAIBHDITbwfL74HWVxdOb3me/I4ZgTEoiw+0Qw4DE9VuUa jane@laptop';
const SSH_KEYGEN_PRIVATE_BODY = [
  'b3BlbnNzaC1rZXktdjEAAAAABG5vbmUAAAAEbm9uZQAAAAAAAAABAAAAMwAAAAtzc2gtZW',
  'QyNTUxOQAAACARwyE28Hy++B1lcXTm95nvyOGYExKIsPtEMOAxPVblGgAAAJD3I6IB9yOi',
  'AQAAAAtzc2gtZWQyNTUxOQAAACARwyE28Hy++B1lcXTm95nvyOGYExKIsPtEMOAxPVblGg',
  'AAAECemDJV50Ozsz+TEfXHdt0mQNRROkD4D9XLaukv1Gx0XhHDITbwfL74HWVxdOb3me/I',
  '4ZgTEoiw+0Qw4DE9VuUaAAAAC2phbmVAbGFwdG9wAQI=',
];

describe('OpenSSH Ed25519 format', () => {
  const key = ed25519Key(hex(SEED), hex(PUB), 'jane@laptop', CHECKINT);

  it('writes the public line ssh-keygen wrote', () => {
    expect(key.publicKey).toBe(SSH_KEYGEN_PUBLIC);
  });

  it('writes the private key file ssh-keygen wrote, byte for byte', () => {
    const lines = key.privateKey.trim().split('\n');
    expect(lines[0]).toBe('-----BEGIN OPENSSH PRIVATE KEY-----');
    expect(lines.at(-1)).toBe('-----END OPENSSH PRIVATE KEY-----');
    expect(lines.slice(1, -1)).toEqual(SSH_KEYGEN_PRIVATE_BODY);
  });

  it('gives the fingerprint ssh-keygen -l prints', async () => {
    expect(await sshFingerprint(key.publicKey)).toBe('SHA256:/RG/jjKDyBkLgg3e/3jtsK+/FroIezRUGDiaKATz0gM');
  });
});

describe('mpint', () => {
  it('drops leading zeros and adds one back when the top bit is set', () => {
    expect(mpint(Uint8Array.of(0, 0, 0x7f))).toEqual(Uint8Array.of(0, 0, 0, 1, 0x7f));
    expect(mpint(Uint8Array.of(0x80))).toEqual(Uint8Array.of(0, 0, 0, 2, 0, 0x80));
    expect(mpint(Uint8Array.of(0, 0))).toEqual(Uint8Array.of(0, 0, 0, 0));
  });
});

/** Does `ssh-keygen -y` derive the same public key from our private file? Only where ssh-keygen exists. */
const hasSshKeygen = (() => {
  try {
    execFileSync('ssh-keygen', ['-?'], { stdio: 'ignore' });
    return true;
  } catch (e) {
    return (e as { status?: number }).status != null;
  }
})();

describe.skipIf(!hasSshKeygen)('keys made in the browser, read by OpenSSH', () => {
  for (const type of ['ed25519', 'rsa'] as const) {
    it(`ssh-keygen reads our ${type} private key and derives our public key from it`, async () => {
      const k = await sshKeyPair(type, 'test@yappykit', type === 'rsa' ? 3072 : undefined);
      const dir = mkdtempSync(join(tmpdir(), 'yk-ssh-'));
      try {
        const file = join(dir, 'id');
        writeFileSync(file, k.privateKey, { mode: 0o600 });
        const derived = execFileSync('ssh-keygen', ['-y', '-f', file], { encoding: 'utf8' }).trim();
        expect(derived).toBe(k.publicKey);
        const printed = execFileSync('ssh-keygen', ['-l', '-f', file], { encoding: 'utf8' });
        expect(printed).toContain(await sshFingerprint(k.publicKey));
        if (type === 'rsa') expect(printed.startsWith('3072 ')).toBe(true);
      } finally {
        rmSync(dir, { recursive: true, force: true });
      }
    });
  }
});
