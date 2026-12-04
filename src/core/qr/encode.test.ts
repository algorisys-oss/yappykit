import { describe, it, expect } from 'vitest';
import jsQR from 'jsqr';
import { makeQr, qrSvg, QUIET_ZONE, PURPOSES, MAX_QR_BYTES } from './encode';

/** Paint the matrix the way a printer would and read it back with a real decoder. */
function readBack(modules: boolean[][], scale = 4): string | null {
  const n = modules.length * scale;
  const px = new Uint8ClampedArray(n * n * 4);
  for (let y = 0; y < n; y++)
    for (let x = 0; x < n; x++) {
      const v = modules[Math.floor(y / scale)]![Math.floor(x / scale)] ? 0 : 255;
      px.set([v, v, v, 255], (y * n + x) * 4);
    }
  return jsQR(px, n, n)?.data ?? null;
}

describe('makeQr', () => {
  it('encodes text that a real decoder reads back, Unicode included', () => {
    for (const text of ['https://yappykit.com/qr-generator', 'Hello, World', 'héllo 😀 日本']) {
      expect(readBack(makeQr(text, 'everyday').modules)).toBe(text);
    }
  });

  it('keeps a four-module light quiet zone on every side', () => {
    const qr = makeQr('HELLO', 'everyday');
    expect(QUIET_ZONE).toBe(4);
    expect(qr.size).toBe(21 + 8);
    expect(qr.modules.length).toBe(qr.size);
    for (let i = 0; i < qr.size; i++)
      for (let k = 0; k < 4; k++) {
        expect(qr.modules[k]![i]).toBe(false);
        expect(qr.modules[qr.size - 1 - k]![i]).toBe(false);
        expect(qr.modules[i]![k]).toBe(false);
        expect(qr.modules[i]![qr.size - 1 - k]).toBe(false);
      }
    // The finder pattern starts right after the quiet zone.
    expect(qr.modules[4]![4]).toBe(true);
  });

  it('chooses the error correction from the purpose', () => {
    const long = 'https://example.com/a-fairly-long-path/with/several/parts?and=a&query=string&x=1234567890';
    expect(makeQr(long, 'small').level).toBe('L');
    expect(makeQr(long, 'everyday').level).toBe('M');
    expect(makeQr(long, 'rough').level).toBe('Q');
    expect(makeQr(long, 'harsh').level).toBe('H');
    expect(PURPOSES.map((p) => p.value)).toEqual(['small', 'everyday', 'rough', 'harsh']);
  });

  it('gives a smaller code for "printed small" than for "must survive damage"', () => {
    const long = 'https://example.com/a-fairly-long-path/with/several/parts?and=a&query=string&x=1234567890';
    expect(makeQr(long, 'small').version).toBeLessThan(makeQr(long, 'harsh').version);
  });

  it('raises the level for free when the same size has room for more', () => {
    // "HELLO" fits version 1 even at H, so asking for L costs nothing extra to upgrade.
    const qr = makeQr('HELLO', 'small');
    expect(qr.version).toBe(1);
    expect(qr.level).toBe('H');
    expect(qr.requested).toBe('L');
  });

  it('refuses empty text and text past the largest code, in words', () => {
    expect(() => makeQr('', 'everyday')).toThrow(/Type/);
    expect(() => makeQr('x'.repeat(MAX_QR_BYTES + 1), 'small')).toThrow(/too long/);
    expect(() => makeQr('x'.repeat(2500), 'harsh')).toThrow(/too long/);
    expect(() => makeQr('bad \ud800 surrogate', 'everyday')).toThrow(/character/);
  });

  it('counts bytes, not characters', () => {
    expect(makeQr('日本', 'everyday').bytes).toBe(6);
  });
});

describe('qrSvg', () => {
  it('draws one unit per module with a light background, at the full size', () => {
    const qr = makeQr('HELLO', 'everyday');
    const svg = qrSvg(qr.modules);
    expect(svg).toContain(`viewBox="0 0 ${qr.size} ${qr.size}"`);
    expect(svg).toContain('fill="#ffffff"');
    expect(svg).toContain('shape-rendering="crispEdges"');
    // Row 4 starts with the 7-module dark top edge of the finder pattern.
    expect(svg).toContain('M4 4h7v1h-7z');
  });
});
