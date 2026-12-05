import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fft, spectrogram, rowToBin, FLOOR_DB } from './spectrum';
import { decodeWav } from './wav';

describe('fft', () => {
  it('matches a plain DFT', () => {
    const n = 16;
    const x = Array.from({ length: n }, (_, i) => Math.sin(i * 1.3) + 0.5 * Math.cos(i * 0.4));
    const re = Float64Array.from(x);
    const im = new Float64Array(n);
    fft(re, im);
    for (let k = 0; k < n; k++) {
      let r = 0;
      let m = 0;
      for (let t = 0; t < n; t++) {
        r += x[t]! * Math.cos((-2 * Math.PI * k * t) / n);
        m += x[t]! * Math.sin((-2 * Math.PI * k * t) / n);
      }
      expect(re[k]).toBeCloseTo(r, 9);
      expect(im[k]).toBeCloseTo(m, 9);
    }
  });

  it('refuses a length that is not a power of two', () => {
    expect(() => fft(new Float64Array(12), new Float64Array(12))).toThrow();
  });
});

describe('spectrogram', () => {
  const SR = 8000;
  const tone = (hz: number, amp: number, seconds = 1) =>
    Float32Array.from({ length: SR * seconds }, (_, i) => amp * Math.sin((2 * Math.PI * hz * i) / SR));

  it('puts a sine in its bin at its level in dBFS', () => {
    const s = spectrogram([tone(1000, 0.5)], SR, { fftSize: 512, columns: 10 });
    expect(s.bins).toBe(256);
    expect(s.binHz).toBeCloseTo(15.625);
    const col = s.data.subarray(5 * s.bins, 6 * s.bins);
    const k = Math.round(1000 / s.binHz);
    expect(col[k]).toBeCloseTo(-6.02, 0);
    expect(col[k + 20]!).toBeLessThan(-60);
  });

  it('finds the strongest frequency between bins', () => {
    const s = spectrogram([tone(1234, 0.5)], SR, { fftSize: 1024, columns: 8 });
    expect(Math.abs(s.strongestHz - 1234)).toBeLessThan(2);
  });

  it('shows a tone that changes over time in the right columns', () => {
    const x = new Float32Array(SR * 2);
    x.set(tone(500, 0.5), 0);
    x.set(tone(2000, 0.5), SR);
    const s = spectrogram([x], SR, { fftSize: 512, columns: 4 });
    const at = (c: number, hz: number) => s.data[c * s.bins + Math.round(hz / s.binHz)]!;
    expect(at(0, 500)).toBeGreaterThan(at(0, 2000) + 40);
    expect(at(3, 2000)).toBeGreaterThan(at(3, 500) + 40);
  });

  it('floors silence instead of returning -Infinity', () => {
    const s = spectrogram([new Float32Array(4000)], SR, { fftSize: 256, columns: 2 });
    expect(Math.min(...s.data)).toBe(FLOOR_DB);
    expect(s.strongestHz).toBe(0);
  });

  it('handles a file shorter than one window', () => {
    const s = spectrogram([tone(1000, 0.5, 0.01)], SR, { fftSize: 1024, columns: 3 });
    expect(s.data.length).toBe(3 * 512);
  });

  it('reads the e2e fixture: strongest at 440 Hz', () => {
    const wav = decodeWav(new Uint8Array(readFileSync(resolve(__dirname, '../../../tests/e2e/fixtures/tone-2s.wav'))));
    const s = spectrogram(wav.channels, wav.sampleRate, { fftSize: 2048, columns: 500 });
    expect(Math.round(s.strongestHz)).toBe(440);
  });
});

describe('rowToBin', () => {
  it('puts high frequencies at the top row and low ones at the bottom', () => {
    expect(rowToBin(0, 100, 'linear', 1000)).toBeCloseTo(995);
    expect(rowToBin(99, 100, 'linear', 1000)).toBeCloseTo(5);
  });
  it('gives low frequencies more room on the log scale', () => {
    expect(rowToBin(50, 100, 'log', 1024)).toBeLessThan(rowToBin(50, 100, 'linear', 1024) / 10);
    expect(rowToBin(99, 100, 'log', 1024)).toBeGreaterThanOrEqual(1);
  });
});
