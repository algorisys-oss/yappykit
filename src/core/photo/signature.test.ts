import { describe, expect, it } from 'vitest';
import { budgetOf, outputSize, padJpeg, SIGNATURE_PRESETS, KEEP_SHAPE_WIDTH } from './signature';

/** The smallest thing shaped like a JPEG: SOI, one APP0-ish segment, EOI. */
const jpeg = () => new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x04, 0x4a, 0x46, 0xff, 0xd9]);

/** Walk the marker segments after SOI, the way a decoder does, until it meets a non-segment marker. */
function segments(bytes: Uint8Array): { marker: number; length: number }[] {
  const out: { marker: number; length: number }[] = [];
  let at = 2;
  while (at < bytes.length && bytes[at] === 0xff && bytes[at + 1] !== 0xd9) {
    const length = (bytes[at + 2]! << 8) | bytes[at + 3]!;
    out.push({ marker: bytes[at + 1]!, length });
    at += 2 + length;
  }
  return out;
}

describe('padJpeg', () => {
  it('grows the file to exactly the size asked for', () => {
    expect(padJpeg(jpeg(), 10_240).byteLength).toBe(10_240);
  });

  it('keeps the JPEG start, the original segments and the end marker intact', () => {
    const src = jpeg();
    const out = padJpeg(src, 5_000);
    expect([...out.slice(0, 2)]).toEqual([0xff, 0xd8]);
    expect([...out.slice(-src.length + 2)]).toEqual([...src.slice(2)]);
  });

  it('adds only comment segments, each with a length a decoder accepts', () => {
    // Bigger than one segment can hold, so it has to split.
    const out = padJpeg(jpeg(), 150_000);
    const segs = segments(out);
    const comments = segs.filter((s) => s.marker === 0xfe);
    expect(comments.length).toBeGreaterThan(2);
    for (const c of comments) {
      expect(c.length).toBeGreaterThanOrEqual(2);
      expect(c.length).toBeLessThanOrEqual(0xffff);
    }
    expect(segs.at(-1)!.marker).toBe(0xe0);
  });

  it('handles a gap too small for a segment of its own by spreading it', () => {
    // 0xffff + 2 + 1: one full segment would leave a single byte, which no segment can be.
    const src = jpeg();
    const want = src.byteLength + 0xffff + 2 + 1;
    const out = padJpeg(src, want);
    expect(out.byteLength).toBe(want);
    expect(segments(out).every((s) => s.length >= 2)).toBe(true);
  });

  it('leaves a file that is already big enough alone', () => {
    const src = jpeg();
    expect(padJpeg(src, 4)).toBe(src);
  });

  it('refuses something that is not a JPEG', () => {
    expect(() => padJpeg(new Uint8Array([0x89, 0x50, 0x4e, 0x47]), 100)).toThrow(/JPEG/);
  });
});

describe('budgetOf', () => {
  it('aims under the smaller reading of the maximum and over the larger reading of the minimum', () => {
    // 20 KB is 20,000 or 20,480 bytes depending on the portal; 10 KB is 10,000 or 10,240.
    expect(budgetOf({ minKb: 10, maxKb: 20 })).toEqual({ min: 10_240, max: 20_000 });
  });

  it('has no minimum when none is set', () => {
    expect(budgetOf({ minKb: 0, maxKb: 30 })).toEqual({ min: 0, max: 30_000 });
  });
});

describe('outputSize', () => {
  it('uses the preset’s exact pixels when it has them', () => {
    const banking = SIGNATURE_PRESETS.find((p) => p.id === 'banking')!;
    expect(outputSize(banking, { width: 900, height: 200 })).toEqual({ width: 140, height: 60 });
  });

  it('keeps the signature’s shape at a fixed width when the preset sets none', () => {
    const neet = SIGNATURE_PRESETS.find((p) => p.id === 'neet')!;
    expect(outputSize(neet, { width: 900, height: 300 })).toEqual({ width: KEEP_SHAPE_WIDTH, height: KEEP_SHAPE_WIDTH / 3 });
  });

  it('does not enlarge a small signature to reach that width', () => {
    const neet = SIGNATURE_PRESETS.find((p) => p.id === 'neet')!;
    expect(outputSize(neet, { width: 200, height: 80 })).toEqual({ width: 200, height: 80 });
  });

  it('every preset says where its numbers came from and when they were checked', () => {
    for (const p of SIGNATURE_PRESETS) {
      expect(p.sourceUrl).toMatch(/^https:\/\//);
      expect(p.lastVerified).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(p.maxKb).toBeGreaterThan(p.minKb);
    }
  });
});
