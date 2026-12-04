// @vitest-environment node
import { describe, it, expect } from 'vitest';
import { compareBlobs, looksLikeText } from './compare';

const blob = (s: string | Uint8Array<ArrayBuffer>) => new Blob([s]);

describe('compareBlobs', () => {
  it('calls two equal files identical', async () => {
    const r = await compareBlobs(blob('hello'), blob('hello'));
    expect(r).toEqual({ identical: true, sizeA: 5, sizeB: 5, firstDiff: null, byteA: null, byteB: null, line: null });
  });

  it('finds the first differing byte and its line', async () => {
    const r = await compareBlobs(blob('one\ntwo\nthree'), blob('one\ntwo\nthrEe'));
    expect(r.identical).toBe(false);
    expect(r.firstDiff).toBe(11);
    expect([r.byteA, r.byteB]).toEqual([0x65, 0x45]);
    expect(r.line).toBe(3);
  });

  it('finds a difference past the first chunk', async () => {
    const a = new Uint8Array(10_000).fill(7);
    const b = a.slice();
    b[9_001] = 8;
    const r = await compareBlobs(blob(a), blob(b), undefined, 1024);
    expect(r.firstDiff).toBe(9_001);
    expect(r.line).toBe(1);
  });

  it('puts the difference at the end of the shorter file when one is a prefix of the other', async () => {
    const r = await compareBlobs(blob('abc'), blob('abcdef'));
    expect(r).toMatchObject({ identical: false, firstDiff: 3, byteA: null, byteB: 0x64 });
  });

  it('treats two empty files as identical', async () => {
    expect((await compareBlobs(blob(''), blob(''))).identical).toBe(true);
  });

  it('reports progress up to 1', async () => {
    const seen: number[] = [];
    await compareBlobs(blob(new Uint8Array(5000)), blob(new Uint8Array(5000)), (f) => seen.push(f), 1024);
    expect(seen.at(-1)).toBe(1);
    expect(seen).toEqual([...seen].sort((x, y) => x - y));
  });
});

describe('looksLikeText', () => {
  it('accepts UTF-8 text, even cut mid-character', () => {
    expect(looksLikeText(new TextEncoder().encode('name,price\ncafé,3\n'))).toBe(true);
    expect(looksLikeText(new TextEncoder().encode('café').subarray(0, 4))).toBe(true);
  });

  it('rejects NUL bytes and invalid UTF-8', () => {
    expect(looksLikeText(new Uint8Array([0x50, 0x4b, 0x03, 0x04, 0x00]))).toBe(false);
    expect(looksLikeText(new Uint8Array([0x66, 0xff, 0x66]))).toBe(false);
  });

  it('does not call an empty file text', () => {
    expect(looksLikeText(new Uint8Array())).toBe(false);
  });
});
