/**
 * Words and time, both ways: how long a text takes to say, and how many words
 * fit a slot. The rounding matches analyzeText, so the two never disagree.
 */
import { SPEAKING_WPM } from './analyze';

export function secondsAt(words: number, wpm: number): number {
  return Math.round((words / wpm) * 60);
}

/** The most words that fit in the time: rounded down, so the answer never overruns. */
export function wordsIn(seconds: number, wpm: number): number {
  return Math.floor((seconds * wpm) / 60);
}

export const SPEAKING_PACES = [
  { id: 'slow', label: 'Slow and clear', wpm: 120 },
  { id: 'steady', label: 'Comfortable', wpm: SPEAKING_WPM },
  { id: 'brisk', label: 'Brisk', wpm: 170 },
] as const;
