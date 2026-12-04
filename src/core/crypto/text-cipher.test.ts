import { describe, it, expect } from 'vitest';
import { encryptText, decryptText, CipherError, ITERATIONS, MAX_ITERATIONS } from './text-cipher';

// Low so the suite stays quick; the default is checked once on its own.
const FAST = { iterations: 1000 };

/** Swap one character of a Base64url field for another valid one. */
function flip(token: string, part: number): string {
  const parts = token.split('.');
  const s = parts[part]!;
  const i = Math.floor(s.length / 2);
  parts[part] = s.slice(0, i) + (s[i] === 'A' ? 'B' : 'A') + s.slice(i + 1);
  return parts.join('.');
}

describe('encryptText / decryptText', () => {
  it('round-trips text, including accents, emoji and new lines', async () => {
    const text = 'Café keys: 🗝️\nline two\r\n\ttabbed';
    const token = await encryptText(text, 'correct horse', FAST);
    expect(await decryptText(token, 'correct horse')).toBe(text);
  });

  it('writes one self-describing string: version, iterations, salt, IV, ciphertext', async () => {
    const token = await encryptText('hi', 'pw', FAST);
    const [version, iterations, salt, iv, body] = token.split('.');
    expect(version).toBe('ykenc1');
    expect(iterations).toBe('1000');
    expect(salt).toMatch(/^[A-Za-z0-9_-]{22}$/); // 16 bytes
    expect(iv).toMatch(/^[A-Za-z0-9_-]{16}$/); // 12 bytes
    // 2 bytes of text plus the 16-byte GCM tag.
    expect(body).toMatch(/^[A-Za-z0-9_-]{24}$/);
  });

  it('uses a fresh salt and IV every time', async () => {
    const a = await encryptText('same', 'pw', FAST);
    const b = await encryptText('same', 'pw', FAST);
    expect(a).not.toBe(b);
  });

  it('defaults to 600,000 PBKDF2 iterations', async () => {
    expect(ITERATIONS).toBe(600_000);
    const token = await encryptText('x', 'pw');
    expect(token.split('.')[1]).toBe('600000');
    expect(await decryptText(token, 'pw')).toBe('x');
  }, 20_000);

  it('reproduces a known string when given the salt and IV', async () => {
    const salt = new Uint8Array(16).fill(1);
    const iv = new Uint8Array(12).fill(2);
    const a = await encryptText('Meet at noon.', 'river', { iterations: 1000, salt, iv });
    const b = await encryptText('Meet at noon.', 'river', { iterations: 1000, salt, iv });
    expect(a).toBe(b);
    expect(await decryptText(a, 'river')).toBe('Meet at noon.');
  });

  it('tolerates spaces and line breaks pasted into the string', async () => {
    const token = await encryptText('wrapped', 'pw', FAST);
    const mangled = `  ${token.slice(0, 20)}\n${token.slice(20)} \n`;
    expect(await decryptText(mangled, 'pw')).toBe('wrapped');
  });

  it('says plainly when the password is wrong, and never returns garbage', async () => {
    const token = await encryptText('secret', 'right', FAST);
    await expect(decryptText(token, 'wrong')).rejects.toThrow(CipherError);
    await expect(decryptText(token, 'wrong')).rejects.toThrow(/wrong password|changed/i);
  });

  it('refuses ciphertext that was changed', async () => {
    const token = await encryptText('pay 100', 'pw', FAST);
    await expect(decryptText(flip(token, 4), 'pw')).rejects.toThrow(/wrong password|changed/i);
  });

  it('refuses a changed salt or IV', async () => {
    const token = await encryptText('pay 100', 'pw', FAST);
    await expect(decryptText(flip(token, 2), 'pw')).rejects.toThrow(CipherError);
    await expect(decryptText(flip(token, 3), 'pw')).rejects.toThrow(CipherError);
  });

  it('refuses a changed iteration count', async () => {
    const token = await encryptText('pay 100', 'pw', FAST);
    await expect(decryptText(token.replace('.1000.', '.1001.'), 'pw')).rejects.toThrow(CipherError);
  });

  it('refuses a truncated string with a message about its shape', async () => {
    const token = await encryptText('pay 100', 'pw', FAST);
    await expect(decryptText(token.slice(0, token.lastIndexOf('.')), 'pw')).rejects.toThrow(/not .*encrypted text|incomplete/i);
    const cut = token.slice(0, -5);
    await expect(decryptText(cut, 'pw')).rejects.toThrow(CipherError);
  });

  it('refuses text that is not from this tool', async () => {
    await expect(decryptText('hello world', 'pw')).rejects.toThrow(/does not look like/i);
    await expect(decryptText('ykenc9.1000.a.b.c', 'pw')).rejects.toThrow(/version/i);
  });

  it('refuses an iteration count that would freeze the tab', async () => {
    const token = `ykenc1.${MAX_ITERATIONS + 1}.AAAAAAAAAAAAAAAAAAAAAA.AAAAAAAAAAAAAAAA.AAAAAAAAAAAAAAAAAAAAAA`;
    await expect(decryptText(token, 'pw')).rejects.toThrow(/iterations/i);
  });

  it('asks for a password and for some text', async () => {
    await expect(encryptText('x', '', FAST)).rejects.toThrow(/password/i);
    await expect(encryptText('', 'pw', FAST)).rejects.toThrow(/text/i);
    await expect(decryptText('ykenc1.1000.a.b.c', '')).rejects.toThrow(/password/i);
  });
});
