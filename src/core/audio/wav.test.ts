import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { encodeWav, decodeWav } from './wav';

const ascii = (b: Uint8Array, at: number) => String.fromCharCode(...b.subarray(at, at + 4));

describe('encodeWav', () => {
  it('writes a 44-byte canonical header for 16-bit PCM', () => {
    const b = encodeWav([new Float32Array(10), new Float32Array(10)], 44100);
    const v = new DataView(b.buffer);
    expect(b.byteLength).toBe(44 + 10 * 2 * 2);
    expect(ascii(b, 0)).toBe('RIFF');
    expect(v.getUint32(4, true)).toBe(b.byteLength - 8);
    expect(ascii(b, 8)).toBe('WAVE');
    expect(ascii(b, 12)).toBe('fmt ');
    expect(v.getUint16(20, true)).toBe(1); // PCM
    expect(v.getUint16(22, true)).toBe(2);
    expect(v.getUint32(24, true)).toBe(44100);
    expect(v.getUint32(28, true)).toBe(44100 * 4); // byte rate
    expect(v.getUint16(32, true)).toBe(4); // block align
    expect(v.getUint16(34, true)).toBe(16);
    expect(ascii(b, 36)).toBe('data');
    expect(v.getUint32(40, true)).toBe(40);
  });

  it('interleaves channels and clamps values past full scale instead of wrapping', () => {
    const b = encodeWav([Float32Array.of(1, -1, 2), Float32Array.of(0.5, -2, 0)], 8000);
    const v = new DataView(b.buffer);
    const s = (i: number) => v.getInt16(44 + i * 2, true);
    expect([s(0), s(1), s(2), s(3), s(4), s(5)]).toEqual([32767, 16384, -32768, -32768, 32767, 0]);
  });

  it('refuses channels of different lengths', () => {
    expect(() => encodeWav([new Float32Array(3), new Float32Array(4)], 8000)).toThrow();
  });
});

describe('decodeWav', () => {
  it('round-trips what encodeWav writes, to 16-bit precision', () => {
    const left = Float32Array.from({ length: 100 }, (_, i) => Math.sin(i / 5) * 0.7);
    const right = Float32Array.from({ length: 100 }, (_, i) => Math.cos(i / 7) * 0.2);
    const d = decodeWav(encodeWav([left, right], 22050));
    expect(d.sampleRate).toBe(22050);
    expect(d.channels).toHaveLength(2);
    for (let i = 0; i < 100; i++) {
      expect(d.channels[0]![i]).toBeCloseTo(left[i]!, 4);
      expect(d.channels[1]![i]).toBeCloseTo(right[i]!, 4);
    }
  });

  it('reads the e2e fixture: 2 s of 16 kHz stereo', () => {
    const d = decodeWav(new Uint8Array(readFileSync(resolve(__dirname, '../../../tests/e2e/fixtures/tone-2s.wav'))));
    expect(d.sampleRate).toBe(16000);
    expect(d.channels).toHaveLength(2);
    expect(d.channels[0]!.length).toBe(32000);
  });

  it('rejects a file that is not WAV', () => {
    expect(() => decodeWav(new Uint8Array(64))).toThrow();
  });
});
