import { describe, it, expect } from 'vitest';
import { noteFrequency, noteName, nearestNote, formatHz, PIANO_NOTES } from './notes';

describe('notes', () => {
  it('tunes A4 to 440 Hz and steps by equal temperament', () => {
    expect(noteFrequency(69)).toBe(440);
    expect(noteFrequency(81)).toBe(880);
    expect(noteFrequency(60)).toBeCloseTo(261.626, 3);
  });
  it('names MIDI notes with sharps and octave numbers', () => {
    expect(noteName(69)).toBe('A4');
    expect(noteName(60)).toBe('C4');
    expect(noteName(61)).toBe('C#4');
    expect(noteName(21)).toBe('A0');
  });
  it('finds the nearest note and how many cents off a frequency is', () => {
    expect(nearestNote(440)).toEqual({ midi: 69, name: 'A4', cents: 0 });
    expect(nearestNote(445).name).toBe('A4');
    expect(nearestNote(445).cents).toBe(20);
    expect(nearestNote(1000).name).toBe('B5');
  });
  it('lists the 88 piano keys, A0 to C8', () => {
    expect(PIANO_NOTES).toHaveLength(88);
    expect(PIANO_NOTES[0]!.name).toBe('A0');
    expect(PIANO_NOTES[87]!.name).toBe('C8');
  });
  it('formats frequencies the way the pages show them', () => {
    expect(formatHz(440)).toBe('440 Hz');
    expect(formatHz(261.6256)).toBe('261.63 Hz');
    expect(formatHz(20000)).toBe('20,000 Hz');
  });
});
