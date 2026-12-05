import { describe, expect, it } from 'vitest';
import { encodeWav } from './wav';

const text = (v: DataView, at: number, n: number) =>
  String.fromCharCode(...Array.from({ length: n }, (_, i) => v.getUint8(at + i)));

describe('encodeWav', () => {
  it('writes a 44-byte RIFF header for 16-bit PCM', () => {
    const buf = encodeWav([new Float32Array([0, 0.5])], 48000);
    const v = new DataView(buf);
    expect(buf.byteLength).toBe(44 + 4);
    expect(text(v, 0, 4)).toBe('RIFF');
    expect(v.getUint32(4, true)).toBe(36 + 4);
    expect(text(v, 8, 4)).toBe('WAVE');
    expect(text(v, 12, 4)).toBe('fmt ');
    expect(v.getUint32(16, true)).toBe(16);
    expect(v.getUint16(20, true)).toBe(1); // PCM
    expect(v.getUint16(22, true)).toBe(1); // channels
    expect(v.getUint32(24, true)).toBe(48000);
    expect(v.getUint32(28, true)).toBe(96000); // byte rate
    expect(v.getUint16(32, true)).toBe(2); // block align
    expect(v.getUint16(34, true)).toBe(16);
    expect(text(v, 36, 4)).toBe('data');
    expect(v.getUint32(40, true)).toBe(4);
  });

  it('interleaves channels and scales to 16-bit, clipping out-of-range samples', () => {
    const buf = encodeWav([new Float32Array([1, -1, 2]), new Float32Array([0, 0.5, -3])], 44100);
    const v = new DataView(buf);
    expect(v.getUint16(22, true)).toBe(2);
    expect(v.getUint32(28, true)).toBe(44100 * 4);
    expect(v.getUint16(32, true)).toBe(4);
    expect(v.getUint32(40, true)).toBe(12);
    const s = Array.from({ length: 6 }, (_, i) => v.getInt16(44 + i * 2, true));
    expect(s).toEqual([32767, 0, -32768, 16384, 32767, -32768]);
  });

  it('writes an empty but valid file for no samples', () => {
    const buf = encodeWav([new Float32Array(0)], 8000);
    expect(buf.byteLength).toBe(44);
    expect(new DataView(buf).getUint32(40, true)).toBe(0);
  });

  it('refuses no channels, and channels of different lengths', () => {
    expect(() => encodeWav([], 8000)).toThrow();
    expect(() => encodeWav([new Float32Array(2), new Float32Array(3)], 8000)).toThrow();
  });
});
