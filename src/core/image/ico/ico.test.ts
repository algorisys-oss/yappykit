import { describe, it, expect } from 'vitest';
import { buildIco, squareSource, icoName, BASE_SIZES, EXTRA_SIZES } from './ico';

const png = (n: number, fill: number) => new Uint8Array(n).fill(fill);

describe('buildIco', () => {
  it('writes the ICONDIR header: reserved 0, type 1 for icon, then the count', () => {
    const ico = buildIco([{ size: 16, png: png(10, 1) }]);
    const v = new DataView(ico.buffer);
    expect(v.getUint16(0, true)).toBe(0);
    expect(v.getUint16(2, true)).toBe(1);
    expect(v.getUint16(4, true)).toBe(1);
  });

  it('writes one 16-byte ICONDIRENTRY per image, little-endian, with offsets past the directory', () => {
    const ico = buildIco([
      { size: 16, png: png(10, 1) },
      { size: 32, png: png(20, 2) },
    ]);
    const v = new DataView(ico.buffer);
    // Entry 1 at byte 6.
    expect(v.getUint8(6)).toBe(16); // width
    expect(v.getUint8(7)).toBe(16); // height
    expect(v.getUint8(8)).toBe(0); // palette colours: none
    expect(v.getUint8(9)).toBe(0); // reserved
    expect(v.getUint16(10, true)).toBe(1); // colour planes
    expect(v.getUint16(12, true)).toBe(32); // bits per pixel
    expect(v.getUint32(14, true)).toBe(10); // bytes of image data
    expect(v.getUint32(18, true)).toBe(6 + 16 * 2); // offset: header + two entries
    // Entry 2 at byte 22.
    expect(v.getUint8(22)).toBe(32);
    expect(v.getUint32(30, true)).toBe(20);
    expect(v.getUint32(34, true)).toBe(38 + 10);
    expect(ico.length).toBe(38 + 10 + 20);
  });

  it('copies each PNG payload in byte for byte at its offset', () => {
    const ico = buildIco([
      { size: 16, png: png(3, 7) },
      { size: 48, png: new Uint8Array([9, 8, 7, 6]) },
    ]);
    expect([...ico.slice(38, 41)]).toEqual([7, 7, 7]);
    expect([...ico.slice(41, 45)]).toEqual([9, 8, 7, 6]);
  });

  it('stores 256 as 0 in the one-byte size fields, as the format requires', () => {
    const ico = buildIco([{ size: 256, png: png(4, 0) }]);
    expect(ico[6]).toBe(0);
    expect(ico[7]).toBe(0);
  });

  it('refuses sizes the format cannot hold and an empty list', () => {
    expect(() => buildIco([])).toThrow();
    expect(() => buildIco([{ size: 512, png: png(4, 0) }])).toThrow();
  });
});

describe('squareSource', () => {
  it('crops the centre square of a wide image', () => {
    expect(squareSource(400, 200, 'crop')).toEqual({ sx: 100, sy: 0, sw: 200, sh: 200, dx: 0, dy: 0, dw: 1, dh: 1 });
  });

  it('pads a wide image: the whole picture, centred, the rest left transparent', () => {
    // As fractions of the output square: full width, half height, centred.
    expect(squareSource(400, 200, 'pad')).toEqual({ sx: 0, sy: 0, sw: 400, sh: 200, dx: 0, dy: 0.25, dw: 1, dh: 0.5 });
  });

  it('leaves a square image whole either way', () => {
    expect(squareSource(64, 64, 'pad')).toEqual({ sx: 0, sy: 0, sw: 64, sh: 64, dx: 0, dy: 0, dw: 1, dh: 1 });
  });
});

describe('sizes and names', () => {
  it('offers 16, 32 and 48 as the standard set and 64, 128 and 256 as extras', () => {
    expect(BASE_SIZES).toEqual([16, 32, 48]);
    expect(EXTRA_SIZES).toEqual([64, 128, 256]);
  });

  it('names the file after the original', () => {
    expect(icoName('logo.final.png')).toBe('logo.final.ico');
    expect(icoName('icon')).toBe('icon.ico');
    expect(icoName('')).toBe('favicon.ico');
  });
});
