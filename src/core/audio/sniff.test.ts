import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { sniffAudio } from './sniff';
import { encodeWav } from './wav';

const bytes = (...parts: (number[] | string)[]) =>
  Uint8Array.from(parts.flatMap((p) => (typeof p === 'string' ? [...p].map((c) => c.charCodeAt(0)) : p)));

describe('sniffAudio', () => {
  it('reads a WAV header', () => {
    expect(sniffAudio(encodeWav([new Float32Array(4)], 22050))).toEqual({ format: 'WAV', sampleRate: 22050 });
    const fixture = new Uint8Array(readFileSync(resolve(__dirname, '../../../tests/e2e/fixtures/tone-2s.wav')));
    expect(sniffAudio(fixture)).toEqual({ format: 'WAV', sampleRate: 16000 });
  });
  it('reads FLAC STREAMINFO', () => {
    // 44100 Hz = 0x0AC44, stored in the top 20 bits at offset 18.
    const b = bytes('fLaC', [0, 0, 0, 34], new Array(10).fill(0), [0x0a, 0xc4, 0x42, 0xf0], new Array(20).fill(0));
    expect(sniffAudio(b)).toEqual({ format: 'FLAC', sampleRate: 44100 });
  });
  it('reads an MP3 frame header, skipping an ID3 tag', () => {
    // MPEG-1 Layer III, 128 kbps, 48 kHz (index 1).
    const frame = [0xff, 0xfb, 0x94, 0x00];
    expect(sniffAudio(bytes(frame, new Array(8).fill(0)))).toEqual({ format: 'MP3', sampleRate: 48000 });
    const tagged = bytes('ID3', [4, 0, 0, 0, 0, 0, 10], new Array(10).fill(0), [0xff, 0xfb, 0x90, 0x00], new Array(8).fill(0));
    expect(sniffAudio(tagged)).toEqual({ format: 'MP3', sampleRate: 44100 });
  });
  it('reads raw AAC (ADTS)', () => {
    // Sampling index 4 = 44100 Hz, bits 2..5 of byte 2.
    expect(sniffAudio(bytes([0xff, 0xf1, 0x50, 0x80], new Array(8).fill(0)))).toEqual({ format: 'AAC', sampleRate: 44100 });
  });
  it('reads Ogg Vorbis and Opus', () => {
    const page = (packet: number[]) => bytes('OggS', new Array(22).fill(0), [1, packet.length], packet);
    const vorbis = [1, ...[...'vorbis'].map((c) => c.charCodeAt(0)), 0, 0, 0, 0, 2, 0x22, 0x56, 0, 0];
    expect(sniffAudio(page(vorbis))).toEqual({ format: 'Ogg Vorbis', sampleRate: 22050 });
    const opus = [...[...'OpusHead'].map((c) => c.charCodeAt(0)), 1, 2, 0, 0, 0x80, 0xbb, 0, 0];
    expect(sniffAudio(page(opus))).toEqual({ format: 'Opus', sampleRate: 48000 });
  });
  it('reads the sample rate from an M4A sample entry', () => {
    const entry = bytes([0, 0, 0, 36], 'mp4a', new Array(6).fill(0), [0, 1], new Array(8).fill(0), [0, 2, 0, 16], [0, 0, 0, 0], [0xac, 0x44, 0, 0]);
    const file = bytes([0, 0, 0, 16], 'ftyp', 'M4A ', [0, 0, 0, 0], Array.from(entry));
    expect(sniffAudio(file)).toEqual({ format: 'M4A', sampleRate: 44100 });
  });
  it('says so when it does not know', () => {
    expect(sniffAudio(new Uint8Array(32))).toEqual({ format: null, sampleRate: null });
  });
});
