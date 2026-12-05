import { describe, it, expect } from 'vitest';
import { clampBpm, beatInterval, scheduleBeats, tempoMarking, formatInterval } from './metronome';

describe('metronome', () => {
  it('keeps the tempo between 30 and 260 BPM', () => {
    expect(clampBpm(10)).toBe(30);
    expect(clampBpm(300)).toBe(260);
    expect(clampBpm(120.4)).toBe(120);
    expect(clampBpm(NaN)).toBe(120);
  });
  it('turns BPM into the gap between beats', () => {
    expect(beatInterval(120)).toBe(0.5);
    expect(formatInterval(90)).toBe('667 ms between beats');
  });
  it('schedules every beat that falls before the horizon, and only those', () => {
    const r = scheduleBeats({ nextTime: 1, beat: 0 }, 2.1, 120, 4);
    expect(r.beats.map((b) => b.time)).toEqual([1, 1.5, 2]);
    expect(r.state).toEqual({ nextTime: 2.5, beat: 3 });
  });
  it('accents the first beat of each bar, carrying the count between calls', () => {
    let state = { nextTime: 0, beat: 0 };
    const accents: boolean[] = [];
    for (let h = 0.2; h < 4; h += 0.3) {
      const r = scheduleBeats(state, h, 120, 3);
      accents.push(...r.beats.map((b) => b.accent));
      state = r.state;
    }
    expect(accents.slice(0, 7)).toEqual([true, false, false, true, false, false, true]);
  });
  it('accents nothing when there is no bar', () => {
    const r = scheduleBeats({ nextTime: 0, beat: 0 }, 2, 120, 1);
    expect(r.beats.every((b) => !b.accent)).toBe(true);
  });
  it('names the tempo the way sheet music does', () => {
    expect(tempoMarking(50)).toBe('Largo');
    expect(tempoMarking(90)).toBe('Andante');
    expect(tempoMarking(132)).toBe('Allegro');
    expect(tempoMarking(240)).toBe('Prestissimo');
  });
});
