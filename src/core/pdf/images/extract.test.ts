import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { PDFDocument, PDFName, type PDFRawStream } from 'pdf-lib';
import type { Raster } from '../../image/pixels/raster';
import { extractImages, toRgba, unpredict, type Sampled } from './extract';

const fixture = (n: string) => new Uint8Array(readFileSync(resolve(__dirname, '../../../../tests/e2e/fixtures', n)));
/** Stands in for the PNG encoder: records the raster and returns its first pixel. */
const rasters: Raster[] = [];
const encode = async (r: Raster) => {
  rasters.push(r);
  return Uint8Array.of(...r.data.subarray(0, 4));
};

/** A one-page PDF with one image XObject built from the given dictionary and samples. */
async function pdfWith(dict: Record<string, unknown>, samples: Uint8Array, extra?: (doc: PDFDocument) => Record<string, unknown>) {
  const doc = await PDFDocument.create();
  const page = doc.addPage([100, 100]);
  const more = extra?.(doc) ?? {};
  // A Filter given here is the point of the test, so the samples go in as they are.
  const full = { Type: 'XObject', Subtype: 'Image', ...dict, ...more };
  const stream: PDFRawStream = dict.Filter ? doc.context.stream(samples, full) : doc.context.flateStream(samples, full);
  page.node.setXObject(PDFName.of('Im0'), doc.context.register(stream));
  return doc.save();
}

describe('unpredict', () => {
  it('undoes the PNG row filters', () => {
    // Two rows of 3 one-byte samples: row 1 "Sub", row 2 "Up".
    const encoded = Uint8Array.of(1, 10, 5, 5, 2, 1, 1, 1);
    expect([...unpredict(encoded, { predictor: 12, colors: 1, bpc: 8, columns: 3 })]).toEqual([10, 15, 20, 11, 16, 21]);
  });
  it('undoes the TIFF predictor', () => {
    expect([...unpredict(Uint8Array.of(10, 5, 5), { predictor: 2, colors: 1, bpc: 8, columns: 3 })]).toEqual([10, 15, 20]);
  });
  it('leaves unpredicted data alone', () => {
    const d = Uint8Array.of(1, 2, 3);
    expect(unpredict(d, { predictor: 1, colors: 1, bpc: 8, columns: 3 })).toBe(d);
  });
});

describe('toRgba', () => {
  const base: Omit<Sampled, 'space' | 'data' | 'bpc'> = { width: 2, height: 1, decodeInvert: false };
  it('reads 1-bit grey', () => {
    const r = toRgba({ ...base, bpc: 1, space: { kind: 'gray' }, data: Uint8Array.of(0b0100_0000) });
    expect([...r.data]).toEqual([0, 0, 0, 255, 255, 255, 255, 255]);
  });
  it('reads CMYK as the colours a print would show', () => {
    const r = toRgba({ ...base, bpc: 8, space: { kind: 'cmyk' }, data: Uint8Array.of(255, 0, 0, 0, 0, 0, 0, 255) });
    expect([...r.data]).toEqual([0, 255, 255, 255, 0, 0, 0, 255]);
  });
  it('looks colours up in an indexed palette', () => {
    const r = toRgba({ ...base, bpc: 8, space: { kind: 'indexed', base: 'rgb', table: Uint8Array.of(255, 0, 0, 0, 0, 255) }, data: Uint8Array.of(1, 0) });
    expect([...r.data]).toEqual([0, 0, 255, 255, 255, 0, 0, 255]);
  });
  it('keeps the high byte of 16-bit samples', () => {
    const r = toRgba({ width: 1, height: 1, decodeInvert: false, bpc: 16, space: { kind: 'gray' }, data: Uint8Array.of(0x80, 0xff) });
    expect([...r.data]).toEqual([128, 128, 128, 255]);
  });
});

describe('extractImages', () => {
  it('lists every image once, by page, JPEGs exactly as stored', async () => {
    rasters.length = 0;
    const out = await extractImages(fixture('with-image.pdf'), 'with-image.pdf', encode);
    expect(out.images.map((i) => [i.name, i.width, i.height, i.stored])).toEqual([
      ['with-image-p1-1.png', 64, 48, false],
      ['with-image-p1-2.png', 296, 296, false],
      ['with-image-p2-1.jpg', 8, 8, true],
    ]);
    expect([...out.images[2]!.bytes]).toEqual([...fixture('exif-gps.jpg')]);
    expect(out.skipped).toEqual([]);
  });

  it('decodes a predicted, indexed image with a soft mask', async () => {
    rasters.length = 0;
    // 2 × 1, palette red and blue, PNG "None" filter on its one row.
    const bytes = await pdfWith(
      { Width: 2, Height: 1, BitsPerComponent: 8, DecodeParms: { Predictor: 15, Colors: 1, BitsPerComponent: 8, Columns: 2 } },
      Uint8Array.of(0, 0, 1),
      (doc) => {
        const mask = doc.context.register(doc.context.flateStream(Uint8Array.of(255, 128), { Type: 'XObject', Subtype: 'Image', Width: 2, Height: 1, ColorSpace: 'DeviceGray', BitsPerComponent: 8 }));
        const lookup = doc.context.register(doc.context.stream(Uint8Array.of(255, 0, 0, 0, 0, 255)));
        return { ColorSpace: ['Indexed', 'DeviceRGB', 1, lookup], SMask: mask };
      },
    );
    const out = await extractImages(bytes, 'x.pdf', encode);
    expect(out.images).toHaveLength(1);
    expect([...rasters[0]!.data]).toEqual([255, 0, 0, 255, 0, 0, 255, 128]);
  });

  it('draws a stencil mask as black on clear', async () => {
    rasters.length = 0;
    const bytes = await pdfWith({ Width: 2, Height: 1, ImageMask: true }, Uint8Array.of(0b0100_0000));
    await extractImages(bytes, 'x.pdf', encode);
    expect([...rasters[0]!.data]).toEqual([0, 0, 0, 255, 0, 0, 0, 0]);
  });

  it('skips a compression it cannot undo and says why', async () => {
    const bytes = await pdfWith({ Width: 2, Height: 1, ColorSpace: 'DeviceGray', BitsPerComponent: 1, Filter: 'JBIG2Decode' }, Uint8Array.of(0));
    const out = await extractImages(bytes, 'x.pdf', encode);
    expect(out.images).toHaveLength(0);
    expect(out.skipped).toEqual([{ page: 1, width: 2, height: 1, reason: expect.stringMatching(/JBIG2/) }]);
  });

  it('refuses a file that is not a PDF', async () => {
    await expect(extractImages(Uint8Array.of(1, 2, 3), 'x.pdf', encode)).rejects.toThrow();
  });
});
