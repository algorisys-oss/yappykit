import { describe, it, expect } from 'vitest';
import { brotliDecompressSync } from 'node:zlib';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { inspectFont, readAxes, readFeatures, featureLabel, isToggleFeature } from './inspect';
import { bytesSource, FontFormatError } from './sfnt';
import { cmap4, cmapTable, head, nameTable, os2, post, sfnt } from './fixtures';

const unbrotli = async (b: Uint8Array) => new Uint8Array(brotliDecompressSync(b));

function maxp(numGlyphs: number): Uint8Array {
  return new Uint8Array([0, 0, 0x50, 0, numGlyphs >> 8, numGlyphs & 0xff]);
}

/** A GSUB/GPOS header with a feature list holding `tags`. */
function layout(tags: string[]): Uint8Array {
  const featureList = 10;
  const out = new Uint8Array(featureList + 2 + tags.length * 6);
  const v = new DataView(out.buffer);
  v.setUint16(0, 1);
  v.setUint16(6, featureList);
  v.setUint16(featureList, tags.length);
  tags.forEach((t, i) => [...t].forEach((c, k) => (out[featureList + 2 + i * 6 + k] = c.charCodeAt(0))));
  return out;
}

function fvar(axes: [string, number, number, number][]): Uint8Array {
  const out = new Uint8Array(16 + axes.length * 20);
  const v = new DataView(out.buffer);
  v.setUint16(0, 1);
  v.setUint16(4, 16);
  v.setUint16(8, axes.length);
  v.setUint16(10, 20);
  axes.forEach(([tag, min, def, max], i) => {
    const at = 16 + i * 20;
    [...tag].forEach((c, k) => (out[at + k] = c.charCodeAt(0)));
    v.setInt32(at + 4, min * 65536);
    v.setInt32(at + 8, def * 65536);
    v.setInt32(at + 12, max * 65536);
  });
  return out;
}

describe('inspectFont', () => {
  it('reads names, glyph count, coverage, style and outlines from a TrueType font', async () => {
    const bytes = sfnt({
      name: nameTable([
        { nameId: 1, value: 'Fixture Sans' },
        { nameId: 2, value: 'Bold Italic' },
        { nameId: 5, value: 'Version 1.2' },
        { nameId: 9, value: 'A. Designer' },
      ]),
      cmap: cmapTable([{ platform: 3, encoding: 1, data: cmap4([{ start: 0x41, end: 0x5a, delta: 0 }]) }]),
      maxp: maxp(40),
      'OS/2': os2({ weightClass: 700 }),
      post: post(-12),
      head: head(2048),
      glyf: new Uint8Array(4),
      GSUB: layout(['liga', 'smcp', 'liga']),
      GPOS: layout(['kern']),
    });
    const r = await inspectFont(bytesSource(bytes), { brotli: null });
    expect(r.container).toBe('TrueType / OpenType');
    const f = r.faces[0]!;
    expect(f.names).toMatchObject({ family: 'Fixture Sans', style: 'Bold Italic', version: 'Version 1.2', designer: 'A. Designer' });
    expect(f.glyphCount).toBe(40);
    expect(f.mapped).toBe(26);
    expect(f.weightClass).toBe(700);
    expect(f.italicAngle).toBe(-12);
    expect(f.unitsPerEm).toBe(2048);
    expect(f.outlines).toBe('TrueType');
    expect(f.features).toEqual(['kern', 'liga', 'smcp']);
    expect(f.blocks).toEqual([{ name: 'Basic Latin', start: 0x20, end: 0x7e, covered: 26, size: 95 }]);
    expect(f.axes).toEqual([]);
  });

  it('names CFF outlines, variable axes and colour tables', async () => {
    const bytes = sfnt(
      { 'CFF ': new Uint8Array(4), fvar: fvar([['wght', 100, 400, 900]]), COLR: new Uint8Array(4), CPAL: new Uint8Array(4) },
      0x4f54544f,
    );
    const f = (await inspectFont(bytesSource(bytes), { brotli: null })).faces[0]!;
    expect(f.outlines).toBe('PostScript (CFF)');
    expect(f.axes).toEqual([{ tag: 'wght', min: 100, default: 400, max: 900 }]);
    expect(f.colour).toEqual(['COLR', 'CPAL']);
    expect(f.names.family).toBe('');
  });

  it('reads the WOFF and WOFF2 fixtures alike, and refuses WOFF2 without a Brotli decoder', async () => {
    const dir = resolve(__dirname, '../../../tests/e2e/fixtures');
    const woff = new Uint8Array(readFileSync(`${dir}/KaTeX_SansSerif-Regular.woff`));
    const woff2 = new Uint8Array(readFileSync(`${dir}/KaTeX_SansSerif-Regular.woff2`));
    const a = await inspectFont(bytesSource(woff), { brotli: null });
    const b = await inspectFont(bytesSource(woff2), { brotli: unbrotli });
    expect(a.container).toBe('WOFF');
    expect(b.container).toBe('WOFF2');
    expect(a.faces[0]!.names.family).toBe('KaTeX_SansSerif');
    expect(a.faces[0]!.names.license).toContain('SIL Open Font License');
    expect(b.faces[0]!.names).toEqual(a.faces[0]!.names);
    expect(b.faces[0]!.mapped).toBe(a.faces[0]!.mapped);
    expect(a.faces[0]!.mapped).toBeGreaterThan(50);
    await expect(inspectFont(bytesSource(woff2), { brotli: null })).rejects.toThrow(FontFormatError);
  });
});

describe('table readers', () => {
  it('give nothing for a table too short to hold what it claims', () => {
    expect(readFeatures(new Uint8Array(4))).toEqual([]);
    expect(readAxes(new Uint8Array(10))).toEqual([]);
  });
});

describe('features', () => {
  it('names the common features and says which a reader can switch', () => {
    expect(featureLabel('smcp')).toBe('Small capitals');
    expect(featureLabel('ss03')).toBe('Stylistic set 3');
    expect(featureLabel('cv11')).toBe('Character variant 11');
    expect(featureLabel('abvm')).toBe('abvm');
    expect(isToggleFeature('smcp')).toBe(true);
    expect(isToggleFeature('ss01')).toBe(true);
    expect(isToggleFeature('mark')).toBe(false);
  });
});
