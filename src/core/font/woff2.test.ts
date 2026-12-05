import { describe, it, expect } from 'vitest';
import { brotliCompressSync, brotliDecompressSync } from 'node:zlib';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { openWoff2, readBase128 } from './woff2';
import { nameTable } from './fixtures';
import { openFonts, bytesSource, FontFormatError } from './sfnt';
import { readNameRecords } from './names';

const unbrotli = async (b: Uint8Array) => new Uint8Array(brotliDecompressSync(b));

/** A WOFF2 holding the given tables untransformed, built from the spec. */
function woff2(tables: [string, Uint8Array][], flavor = 0x00010000): Uint8Array {
  const KNOWN = ['cmap', 'head', 'hhea', 'hmtx', 'maxp', 'name', 'OS/2', 'post'];
  const dir: number[] = [];
  const base128 = (v: number) => {
    const out: number[] = [];
    do {
      out.unshift(v & 0x7f);
      v >>>= 7;
    } while (v > 0);
    return out.map((b, i) => (i < out.length - 1 ? b | 0x80 : b));
  };
  for (const [tag, data] of tables) {
    const known = KNOWN.indexOf(tag);
    if (known >= 0) dir.push(known);
    else dir.push(63, ...[...tag].map((c) => c.charCodeAt(0)));
    dir.push(...base128(data.length));
  }
  const stream = new Uint8Array(tables.reduce((n, [, d]) => n + d.length, 0));
  let at = 0;
  for (const [, d] of tables) {
    stream.set(d, at);
    at += d.length;
  }
  const compressed = new Uint8Array(brotliCompressSync(stream));
  const total = 48 + dir.length + compressed.length;
  const out = new Uint8Array(total);
  const v = new DataView(out.buffer);
  v.setUint32(0, 0x774f4632);
  v.setUint32(4, flavor);
  v.setUint32(8, total);
  v.setUint16(12, tables.length);
  v.setUint32(20, compressed.length);
  out.set(dir, 48);
  out.set(compressed, 48 + dir.length);
  return out;
}

describe('readBase128', () => {
  it('reads the variable-length integers the table directory uses', () => {
    expect(readBase128(new Uint8Array([0x3f]), 0)).toEqual({ value: 63, next: 1 });
    expect(readBase128(new Uint8Array([0x81, 0x00]), 0)).toEqual({ value: 128, next: 2 });
    expect(() => readBase128(new Uint8Array([0x80, 0x01]), 0)).toThrow(FontFormatError);
  });
});

describe('openWoff2', () => {
  it('reads known and arbitrary tables out of the Brotli stream', async () => {
    const name = nameTable([{ nameId: 1, value: 'Woff Two' }]);
    const extra = new Uint8Array([1, 2, 3]);
    const font = await openWoff2(woff2([['name', name], ['ZZZZ', extra]]), unbrotli);
    expect(font.tags).toEqual(['name', 'ZZZZ']);
    expect(readNameRecords((await font.read('name'))!).get(1)).toBe('Woff Two');
    expect(await font.read('ZZZZ')).toEqual(extra);
    expect(await font.read('cmap')).toBeNull();
  });

  it('refuses a collection and a truncated file', async () => {
    await expect(openWoff2(woff2([], 0x74746366), unbrotli)).rejects.toThrow(FontFormatError);
    await expect(openWoff2(new Uint8Array(20), unbrotli)).rejects.toThrow(FontFormatError);
  });

  it('reads a real WOFF2 to the same names as its WOFF twin', async () => {
    const dir = resolve(__dirname, '../../../tests/e2e/fixtures');
    const w2 = await openWoff2(new Uint8Array(readFileSync(`${dir}/KaTeX_SansSerif-Regular.woff2`)), unbrotli);
    const [w1] = await openFonts(bytesSource(new Uint8Array(readFileSync(`${dir}/KaTeX_SansSerif-Regular.woff`))));
    const a = readNameRecords((await w2.read('name'))!);
    const b = readNameRecords((await w1!.read('name'))!);
    expect(a.get(1)).toBe('KaTeX_SansSerif');
    expect(a).toEqual(b);
    expect(await w2.read('cmap')).toEqual(await w1!.read('cmap'));
  });
});
