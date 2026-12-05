/**
 * Binaural beats: a tone in each ear, a few hertz apart.
 *
 * The beat is not in either signal. The brain hears the difference between
 * the ears as a slow pulse, which only happens when each ear gets its own
 * tone, so it needs headphones; through speakers the two tones mix in the air
 * into an ordinary beat. The bands are the EEG names for those rates.
 */

export const BANDS = [
  { name: 'Delta', below: 4 },
  { name: 'Theta', below: 8 },
  { name: 'Alpha', below: 13 },
  { name: 'Beta', below: 30 },
  { name: 'Gamma', below: Infinity },
] as const;

export const bandFor = (beat: number): string => BANDS.find((b) => beat < b.below)!.name;

export const BEAT_PRESETS = [{ beat: 2 }, { beat: 6 }, { beat: 10 }, { beat: 20 }, { beat: 40 }] as const;

export const earFrequencies = (carrier: number, beat: number): { left: number; right: number } => ({
  left: carrier - beat / 2,
  right: carrier + beat / 2,
});
