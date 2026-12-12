import { describe, expect, it } from 'vitest';
import { barcodeArgs, stripToRgba, BARCODE_SIZES } from './barcode';

describe('barcodeArgs', () => {
  it('samples one frame per column across the whole video and writes raw RGB', () => {
    const a = barcodeArgs({ input: 'in-0.mp4', duration: 120, columns: 1200, mode: 'frames' });
    const vf = a[a.indexOf('-vf') + 1]!;
    expect(vf).toBe('fps=1200/120.000,scale=1:270:flags=area');
    expect(a).toEqual(expect.arrayContaining(['-an', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-frames:v', '1200']));
    expect(a.at(-1)).toBe('out-strip.rgb');
  });
  it('averages each frame to one colour in stripe mode', () => {
    const a = barcodeArgs({ input: 'in-0.mp4', duration: 60, columns: 600, mode: 'stripes' });
    expect(a[a.indexOf('-vf') + 1]).toContain('scale=1:1:flags=area');
  });
  it('offers sizes named for their use', () => {
    expect(BARCODE_SIZES.map((s) => s.value)).toContain('wallpaper');
  });
});

describe('stripToRgba', () => {
  it('lays each frame out as one column', () => {
    // Two frames, each 1 x 2: red over green, then blue over white.
    const bytes = new Uint8Array([255, 0, 0, 0, 255, 0, 0, 0, 255, 255, 255, 255]);
    const img = stripToRgba(bytes, 2);
    expect(img.width).toBe(2);
    expect(img.height).toBe(2);
    expect(Array.from(img.data)).toEqual([255, 0, 0, 255, 0, 0, 255, 255, 0, 255, 0, 255, 255, 255, 255, 255]);
  });
  it('ignores a trailing partial frame', () => {
    expect(stripToRgba(new Uint8Array(3 * 2 * 3 + 4), 2).width).toBe(3);
  });
});
