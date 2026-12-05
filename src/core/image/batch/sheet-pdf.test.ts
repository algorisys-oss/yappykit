import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { PDFDocument } from 'pdf-lib';
import { A4_SHEET, sheetPdf } from './sheet-pdf';

const jpeg = new Uint8Array(readFileSync(resolve(__dirname, '../../../../tests/e2e/fixtures/exif-gps.jpg')));

describe('A4_SHEET', () => {
  it('is the printable area of A4 inside 10 mm margins, at 300 dpi', () => {
    expect(A4_SHEET).toEqual({ width: 2244, height: 3271 });
  });
});

describe('sheetPdf', () => {
  it('puts one sheet on each A4 page', async () => {
    const bytes = await sheetPdf([jpeg, jpeg]);
    const doc = await PDFDocument.load(bytes);
    expect(doc.getPageCount()).toBe(2);
    const { width, height } = doc.getPage(0).getSize();
    expect(Math.round(width)).toBe(595);
    expect(Math.round(height)).toBe(842);
  });
});
