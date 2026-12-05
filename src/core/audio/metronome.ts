/**
 * Metronome timing, as a lookahead scheduler.
 *
 * A click fired from setInterval lands whenever the main thread gets round to
 * it, which drifts by tens of milliseconds and much more in a background tab.
 * Instead a timer wakes often and books every click due in the next moment at
 * an exact time on the AudioContext clock, which runs on the audio thread. The
 * timer may be late; the clicks are not. This module is the booking step.
 */

export const MIN_BPM = 30;
export const MAX_BPM = 260;
/** How far ahead clicks are booked, and how often the timer wakes to book more. */
export const SCHEDULE_AHEAD_S = 0.1;
export const TICK_MS = 25;

export const clampBpm = (bpm: number): number =>
  Number.isFinite(bpm) ? Math.min(MAX_BPM, Math.max(MIN_BPM, Math.round(bpm))) : 120;

export const beatInterval = (bpm: number): number => 60 / bpm;

export const formatInterval = (bpm: number): string => `${Math.round(beatInterval(bpm) * 1000)} ms between beats`;

export interface BeatState {
  nextTime: number;
  /** Beats booked so far, counted from the start. */
  beat: number;
}

export interface Beat {
  time: number;
  accent: boolean;
  index: number;
}

/** Book every beat before `until`. With one beat per bar there is no downbeat to accent. */
export function scheduleBeats(state: BeatState, until: number, bpm: number, beatsPerBar: number): { beats: Beat[]; state: BeatState } {
  const beats: Beat[] = [];
  let { nextTime, beat } = state;
  while (nextTime < until) {
    beats.push({ time: nextTime, accent: beatsPerBar > 1 && beat % beatsPerBar === 0, index: beat });
    nextTime += beatInterval(bpm);
    beat++;
  }
  return { beats, state: { nextTime, beat } };
}

const MARKINGS = [
  [40, 'Grave'],
  [60, 'Largo'],
  [66, 'Larghetto'],
  [76, 'Adagio'],
  [108, 'Andante'],
  [120, 'Moderato'],
  [168, 'Allegro'],
  [200, 'Presto'],
  [Infinity, 'Prestissimo'],
] as const;

/** The usual Italian name for a tempo. Books disagree at the edges by a few BPM. */
export const tempoMarking = (bpm: number): string => MARKINGS.find(([below]) => bpm < below)![1];
