/**
 * Musical notes in twelve-tone equal temperament, tuned to A4 = 440 Hz.
 *
 * Notes are MIDI numbers internally (A4 = 69) because the arithmetic is then
 * one exponent; names are only for showing.
 */

const NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'] as const;

export const noteFrequency = (midi: number): number => 440 * 2 ** ((midi - 69) / 12);

export const noteName = (midi: number): string => `${NAMES[((midi % 12) + 12) % 12]}${Math.floor(midi / 12) - 1}`;

export function nearestNote(hz: number): { midi: number; name: string; cents: number } {
  const exact = 69 + 12 * Math.log2(hz / 440);
  const midi = Math.round(exact);
  return { midi, name: noteName(midi), cents: Math.round((exact - midi) * 100) || 0 };
}

/** The 88 keys of a piano, A0 (27.5 Hz) to C8 (4186 Hz). */
export const PIANO_NOTES = Array.from({ length: 88 }, (_, i) => ({ midi: 21 + i, name: noteName(21 + i) }));

export const formatHz = (hz: number): string =>
  `${hz.toLocaleString('en-US', { maximumFractionDigits: 2 })} Hz`;
