import { describe, it, expect } from 'vitest';
import { silenceFilters, SILENCE_PRESETS, NOISE_FLOORS } from './silence';

describe('silenceFilters', () => {
  it('removes every pause longer than the minimum, keeping a little of each', () => {
    expect(silenceFilters({ minPause: 0.3, keep: 0.1 }, -50)).toEqual([
      'silenceremove=start_periods=1:start_threshold=-50dB:start_silence=0.1:stop_periods=-1:stop_duration=0.3:stop_threshold=-50dB:stop_silence=0.1',
    ]);
  });
  it('never keeps more of a pause than half its minimum', () => {
    expect(silenceFilters({ minPause: 0.4, keep: 1 }, -35)[0]).toContain('stop_silence=0.2');
  });
});

it('offers pauses from long to tight, and two noise floors', () => {
  expect(SILENCE_PRESETS.map((p) => p.minPause)).toEqual([2, 1, 0.3]);
  expect(NOISE_FLOORS.map((n) => n.db)).toEqual([-50, -35]);
});
