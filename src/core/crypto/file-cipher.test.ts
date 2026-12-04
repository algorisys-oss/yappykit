// @vitest-environment node
import { describe, it, expect } from 'vitest';
import { createDecipheriv, pbkdf2Sync } from 'node:crypto';
import {
  HEADER_BYTES,
  MAX_FILE_BYTES,
  decryptBlob,
  decryptedName,
  encryptBlob,
  encryptedName,
  isEncryptedFile,
  readHeader,
} from './file-cipher';

const bytes = (n: number) => new Uint8Array(n).map((_, i) => (i * 37 + 11) & 0xff);
const fast = { iterations: 1000, chunkSize: 1024 };
const read = async (b: Blob) => new Uint8Array(await b.arrayBuffer());

describe('encryptBlob / decryptBlob', () => {
  it('round-trips sizes around the chunk boundaries', async () => {
    for (const n of [0, 1, 1023, 1024, 1025, 3072, 5000]) {
      const plain = bytes(n);
      const enc = await encryptBlob(new Blob([plain]), 'hunter2', fast);
      // One 16-byte tag per chunk, and an empty file is still one chunk.
      expect(enc.size).toBe(HEADER_BYTES + n + 16 * Math.max(1, Math.ceil(n / 1024)));
      expect(await read(await decryptBlob(enc, 'hunter2'))).toEqual(plain);
    }
  });

  it('writes a header any AES-GCM implementation can follow from the description', async () => {
    const salt = new Uint8Array(16).fill(7);
    const noncePrefix = new Uint8Array(8).fill(9);
    const plain = bytes(1500);
    const enc = await read(await encryptBlob(new Blob([plain]), 'pw', { ...fast, salt, noncePrefix }));
    const header = enc.subarray(0, HEADER_BYTES);
    expect(new TextDecoder().decode(header.subarray(0, 6))).toBe('ykencf');
    expect(header[6]).toBe(1);
    // Decrypt the second (final) chunk with Node's own AES-GCM, as the format comment says.
    const key = pbkdf2Sync('pw', salt, 1000, 32, 'sha256');
    const iv = new Uint8Array([...noncePrefix, 0, 0, 0, 1]);
    const chunk = enc.subarray(HEADER_BYTES + 1024 + 16);
    const aad = new Uint8Array([...header, 0, 0, 0, 1, 1]);
    const d = createDecipheriv('aes-256-gcm', key, iv);
    d.setAAD(aad);
    d.setAuthTag(chunk.subarray(chunk.length - 16));
    const out = Buffer.concat([d.update(chunk.subarray(0, chunk.length - 16)), d.final()]);
    expect(new Uint8Array(out)).toEqual(plain.subarray(1024));
  });

  it('uses fresh salt and nonce each time', async () => {
    const a = await read(await encryptBlob(new Blob([bytes(10)]), 'pw', fast));
    const b = await read(await encryptBlob(new Blob([bytes(10)]), 'pw', fast));
    expect(a.subarray(16, HEADER_BYTES)).not.toEqual(b.subarray(16, HEADER_BYTES));
  });

  it('reports progress that rises to 1', async () => {
    const seen: number[] = [];
    await encryptBlob(new Blob([bytes(4000)]), 'pw', { ...fast, onProgress: (f) => seen.push(f) });
    expect(seen).toEqual([...seen].sort((x, y) => x - y));
    expect(seen.at(-1)).toBe(1);
  });

  it('refuses an empty password and a file past the cap', async () => {
    await expect(encryptBlob(new Blob([bytes(1)]), '', fast)).rejects.toThrow('Choose a password');
    const huge = { size: MAX_FILE_BYTES + 1 } as Blob;
    await expect(encryptBlob(huge, 'pw', fast)).rejects.toThrow(/up to 2 GB/);
  });
});

describe('decryptBlob failures', () => {
  const make = (n = 3000) => encryptBlob(new Blob([bytes(n)]), 'right', fast);

  it('names a wrong password when the first chunk fails', async () => {
    await expect(decryptBlob(await make(), 'wrong')).rejects.toThrow(/Wrong password/);
  });

  it('says a later chunk is damaged once the password is known to be right', async () => {
    const enc = await read(await make());
    enc[HEADER_BYTES + 1040 + 5]! ^= 1;
    await expect(decryptBlob(new Blob([enc]), 'right')).rejects.toThrow(/part 2 of 3/);
  });

  it('notices a file cut short at a chunk boundary', async () => {
    const enc = await read(await make());
    const cut = new Blob([enc.subarray(0, HEADER_BYTES + 2 * 1040)]);
    await expect(decryptBlob(cut, 'right')).rejects.toThrow(/incomplete|damaged/);
  });

  it('notices an edited header', async () => {
    const enc = await read(await make());
    enc[20]! ^= 1; // inside the salt
    await expect(decryptBlob(new Blob([enc]), 'right')).rejects.toThrow(/Wrong password/);
  });

  it('notices a cut that leaves less than a tag', async () => {
    const enc = await read(await make());
    // One whole chunk and 10 bytes: too short to hold the next chunk's tag.
    await expect(decryptBlob(new Blob([enc.subarray(0, HEADER_BYTES + 1040 + 10)]), 'right')).rejects.toThrow(/incomplete/);
  });

  it('says plainly when a file is not one of ours', async () => {
    await expect(decryptBlob(new Blob([bytes(200)]), 'x')).rejects.toThrow(/not a file encrypted with Encrypt File/);
    await expect(decryptBlob(new Blob(['ykenc1.600000.abc']), 'x')).rejects.toThrow(/Encrypt Text/);
  });
});

describe('readHeader', () => {
  const header = async () => (await read(await encryptBlob(new Blob([bytes(5)]), 'pw', fast))).subarray(0, HEADER_BYTES);

  it('reads the fields back', async () => {
    const h = readHeader(await header());
    expect(h.iterations).toBe(1000);
    expect(h.chunkSize).toBe(1024);
    expect(h.salt.length).toBe(16);
  });

  it('refuses an unknown version and wild counts', async () => {
    const v = await header();
    v[6] = 2;
    expect(() => readHeader(v)).toThrow(/version 2/);
    const it = await header();
    new DataView(it.buffer, it.byteOffset).setUint32(8, 0xffffffff);
    expect(() => readHeader(it)).toThrow(/iterations/);
    const c = await header();
    new DataView(c.buffer, c.byteOffset).setUint32(12, 3);
    expect(() => readHeader(c)).toThrow(/chunk size/);
  });

  it('isEncryptedFile looks only at the magic', async () => {
    expect(isEncryptedFile(await header())).toBe(true);
    expect(isEncryptedFile(bytes(40))).toBe(false);
  });
});

describe('names', () => {
  it('adds and strips .enc', () => {
    expect(encryptedName('report.pdf')).toBe('report.pdf.enc');
    expect(decryptedName('report.pdf.enc', null)).toBe('report.pdf');
    expect(decryptedName('report.PDF.ENC', null)).toBe('report.PDF');
  });

  it('restores an extension from the bytes when the name lost it', () => {
    const pdf = new TextEncoder().encode('%PDF-1.7 rest');
    expect(decryptedName('scan.enc', pdf)).toBe('scan.pdf');
    expect(decryptedName('blob', pdf)).toBe('blob.pdf');
    expect(decryptedName('blob', bytes(20))).toBe('blob.decrypted');
  });
});
