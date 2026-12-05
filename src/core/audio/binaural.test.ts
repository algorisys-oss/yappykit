import { describe, it, expect } from 'vitest';
import { earFrequencies, bandFor, BEAT_PRESETS } from './binaural';

describe('binaural beats', () => {
  it('splits the beat evenly around the carrier', () => {
    expect(earFrequencies(200, 10)).toEqual({ left: 195, right: 205 });
    expect(earFrequencies(400, 4)).toEqual({ left: 398, right: 402 });
  });
  it('names the band a beat falls in', () => {
    expect(bandFor(2)).toBe('Delta');
    expect(bandFor(6)).toBe('Theta');
    expect(bandFor(10)).toBe('Alpha');
    expect(bandFor(8)).toBe('Alpha');
    expect(bandFor(20)).toBe('Beta');
    expect(bandFor(40)).toBe('Gamma');
  });
  it('offers one preset per band', () => {
    expect(BEAT_PRESETS.map((p) => bandFor(p.beat))).toEqual(['Delta', 'Theta', 'Alpha', 'Beta', 'Gamma']);
  });
});
