import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { analyzeAudio, toDb, formatDb, formatSeconds, formatDc, SILENCE_DB } from './analyze';
import { decodeWav } from './wav';

const SR = 8000;
const sine = (seconds: number, hz: number, amp: number) =>
  Float32Array.from({ length: Math.round(seconds * SR) }, (_, i) => amp * Math.sin((2 * Math.PI * hz * i) / SR));

describe('toDb and formatting', () => {
  it('puts full scale at 0 dBFS and half scale at about -6', () => {
    expect(toDb(1)).toBe(0);
    expect(toDb(0.5)).toBeCloseTo(-6.02, 2);
    expect(toDb(0)).toBe(-Infinity);
  });
  it('formats levels, times and offsets', () => {
    expect(formatDb(-6.0206)).toBe('-6.0 dBFS');
    expect(formatDb(-Infinity)).toBe('silent');
    expect(formatDb(0)).toBe('0.0 dBFS');
    expect(formatSeconds(2)).toBe('2.00 s');
    expect(formatSeconds(0.00006)).toBe('0.00 s');
    expect(formatSeconds(125.5)).toBe('2:05.5');
    expect(formatSeconds(3725)).toBe('1:02:05.0');
    expect(formatDc(0)).toBe('0.00%');
    expect(formatDc(-0.0123)).toBe('-1.23%');
  });
});

describe('analyzeAudio', () => {
  it('measures a full-length sine: peak, RMS 3 dB below peak, no DC, no silence', () => {
    const s = analyzeAudio({ sampleRate: SR, channels: [sine(1, 100, 0.5)] });
    expect(s.duration).toBe(1);
    expect(s.channelCount).toBe(1);
    expect(s.peakDb).toBeCloseTo(-6.02, 1);
    expect(s.rmsDb).toBeCloseTo(-9.03, 1);
    expect(s.perChannel[0]!.dcOffset).toBeCloseTo(0, 6);
    expect(s.clipped).toBe(0);
    expect(s.leadingSilence).toBeLessThan(0.001);
    expect(s.trailingSilence).toBeLessThan(0.001);
    expect(s.gaps).toEqual([]);
  });

  it('counts samples at full scale as clipped, including ones a float decoder lets past 1', () => {
    const x = sine(0.1, 100, 0.5);
    x[10] = 1;
    x[11] = -1;
    x[12] = 1.3;
    expect(analyzeAudio({ sampleRate: SR, channels: [x] }).clipped).toBe(3);
  });

  it('reports a constant shift as DC offset', () => {
    const x = sine(1, 100, 0.2).map((v) => v + 0.05);
    expect(analyzeAudio({ sampleRate: SR, channels: [x] }).perChannel[0]!.dcOffset).toBeCloseTo(0.05, 4);
  });

  it('finds silence at the start and end, and a silent stretch in the middle', () => {
    const x = new Float32Array(SR * 3);
    x.set(sine(0.5, 200, 0.4), SR * 0.25); // 0.25 .. 0.75
    x.set(sine(1, 200, 0.4), SR * 1.5); //   1.5 .. 2.5
    const s = analyzeAudio({ sampleRate: SR, channels: [x] });
    expect(s.leadingSilence).toBeCloseTo(0.25, 2);
    expect(s.trailingSilence).toBeCloseTo(0.5, 2);
    expect(s.gaps).toHaveLength(1);
    expect(s.gaps[0]!.start).toBeCloseTo(0.75, 2);
    expect(s.gaps[0]!.end).toBeCloseTo(1.5, 2);
  });

  it('treats noise below the threshold as silence', () => {
    const quiet = 10 ** (SILENCE_DB / 20) / 2;
    const x = Float32Array.from({ length: SR }, (_, i) => (i % 2 ? quiet : -quiet));
    const s = analyzeAudio({ sampleRate: SR, channels: [x] });
    expect(s.leadingSilence).toBe(1);
    expect(s.trailingSilence).toBe(1);
  });

  it('calls a channel loud when either channel is', () => {
    const left = new Float32Array(SR);
    const right = sine(1, 100, 0.3);
    const s = analyzeAudio({ sampleRate: SR, channels: [left, right] });
    expect(s.leadingSilence).toBeLessThan(0.01);
    expect(s.perChannel[0]!.peakDb).toBe(-Infinity);
  });

  it('reads the e2e fixture as the numbers its page will show', () => {
    const wav = decodeWav(new Uint8Array(readFileSync(resolve(__dirname, '../../../tests/e2e/fixtures/tone-2s.wav'))));
    const s = analyzeAudio(wav);
    expect(formatSeconds(s.duration)).toBe('2.00 s');
    expect(formatDb(s.peakDb)).toBe('-6.0 dBFS');
    expect(formatDb(s.perChannel[0]!.peakDb)).toBe('-6.0 dBFS');
    expect(formatDb(s.perChannel[1]!.peakDb)).toBe('-10.5 dBFS');
    expect(formatDb(s.rmsDb)).toBe('-12.0 dBFS');
    expect(s.clipped).toBe(0);
    expect(formatSeconds(s.leadingSilence)).toBe('0.00 s');
    expect(formatSeconds(s.trailingSilence)).toBe('0.00 s');
    expect(s.gaps.map((g) => `${formatSeconds(g.start)} to ${formatSeconds(g.end)}`)).toEqual(['0.60 s to 1.10 s']);
  });
});
