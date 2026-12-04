// @vitest-environment node
import { describe, it, expect } from 'vitest';
import { createHash } from 'node:crypto';
import { hashBlob } from './file-hash';

describe('hashBlob', () => {
  const data = new Uint8Array(3_000_001).map((_, i) => (i * 31) & 0xff);
  const blob = new Blob([data]);
  const node = (alg: string) => createHash(alg).update(data).digest('hex');

  it('gives the digests Node gives for the same bytes, read in chunks', async () => {
    const r = await hashBlob(blob, ['MD5', 'SHA-1', 'SHA-256', 'SHA-512']);
    expect(r).toEqual({ MD5: node('md5'), 'SHA-1': node('sha1'), 'SHA-256': node('sha256'), 'SHA-512': node('sha512') });
  });

  it('reports progress that rises to 1', async () => {
    const seen: number[] = [];
    await hashBlob(blob, ['SHA-256'], (f) => seen.push(f));
    expect(seen.length).toBeGreaterThan(1);
    expect(seen).toEqual([...seen].sort((a, b) => a - b));
    expect(seen.at(-1)).toBe(1);
  });

  it('hashes an empty file', async () => {
    expect((await hashBlob(new Blob([]), ['SHA-256']))['SHA-256']).toBe(
      'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855',
    );
  });
});
