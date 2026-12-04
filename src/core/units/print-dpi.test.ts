import { describe, it, expect } from 'vitest';
import { parsePrintSize, pixelsForPrint, printDpi, printQuality } from './print-dpi';

describe('parsePrintSize', () => {
  it('reads inches by default', () => {
    expect(parsePrintSize('8 x 10')).toEqual({ widthIn: 8, heightIn: 10 });
    expect(parsePrintSize('4x6 in')).toEqual({ widthIn: 4, heightIn: 6 });
  });

  it('reads centimetres and millimetres', () => {
    expect(parsePrintSize('20 x 30 cm')).toEqual({ widthIn: 20 / 2.54, heightIn: 30 / 2.54 });
    expect(parsePrintSize('210 × 297 mm')).toEqual({ widthIn: 210 / 25.4, heightIn: 297 / 25.4 });
  });

  it('knows paper names', () => {
    expect(parsePrintSize('A4')).toEqual({ widthIn: 210 / 25.4, heightIn: 297 / 25.4 });
    expect(parsePrintSize('letter')).toEqual({ widthIn: 8.5, heightIn: 11 });
  });

  it('is null when empty and explains junk', () => {
    expect(parsePrintSize(' ')).toBeNull();
    expect(() => parsePrintSize('big')).toThrow('8 x 10');
  });
});

describe('printDpi', () => {
  it('gives the dpi a print gets, turning the paper to match the picture', () => {
    const p = printDpi(6000, 4000, { widthIn: 8, heightIn: 10 });
    expect(p.dpi).toBe(500);
    expect(p.across).toBe(600);
    expect(p.down).toBe(500);
    expect(p.rotated).toBe(true);
    expect(p.crop).toBe('width');
  });

  it('needs no crop when the shapes match', () => {
    const p = printDpi(3000, 2000, { widthIn: 6, heightIn: 4 });
    expect(p).toMatchObject({ dpi: 500, rotated: false, crop: null });
  });
});

describe('pixelsForPrint', () => {
  it('gives the pixels a print needs at a dpi', () => {
    expect(pixelsForPrint(parsePrintSize('A4')!, 300)).toEqual({ width: 2480, height: 3508 });
    expect(pixelsForPrint({ widthIn: 4, heightIn: 6 }, 300)).toEqual({ width: 1200, height: 1800 });
  });

  it('refuses a dpi of zero', () => {
    expect(() => pixelsForPrint({ widthIn: 4, heightIn: 6 }, 0)).toThrow('more than zero');
  });
});

describe('printQuality', () => {
  it('says what a dpi is good for', () => {
    expect(printQuality(300)).toMatch(/photo/);
    expect(printQuality(150)).toMatch(/poster/);
    expect(printQuality(60)).toMatch(/soft/);
  });
});
