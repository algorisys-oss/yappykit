import { describe, it, expect } from 'vitest';
import { reverseFilters, MAX_REVERSE_BYTES, decodedBytes } from './reverse';
import { AudioJobError } from './format';

describe('decodedBytes', () => {
  it('counts 32-bit float samples per channel', () => {
    expect(decodedBytes(2, 16000, 2)).toBe(2 * 16000 * 2 * 4);
  });
});

describe('reverseFilters', () => {
  it('reverses the whole file', () => {
    expect(reverseFilters(2, 16000, 2)).toEqual(['areverse']);
  });
  it('refuses a file too long to hold in memory, with a reason', () => {
    const tooLong = MAX_REVERSE_BYTES / (48000 * 2 * 4) + 60;
    expect(() => reverseFilters(tooLong, 48000, 2)).toThrow(AudioJobError);
  });
  it('assumes 48 kHz stereo when the table does not say', () => {
    expect(reverseFilters(60, null, null)).toEqual(['areverse']);
  });
});
