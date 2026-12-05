/**
 * Cutting silent stretches out.
 *
 * silenceremove with stop_periods=-1 removes every quiet stretch longer than
 * the minimum, not just the ones at the ends. A little of each pause is kept so
 * speech still breathes; cutting pauses to nothing makes sentences collide.
 * "Quiet" is relative to the room, so the threshold is asked as how noisy the
 * background is.
 */
import { t } from '../video/encode';

export interface PauseRule {
  /** Pauses shorter than this stay as they are, in seconds. */
  minPause: number;
  /** How much of a removed pause is left in, in seconds. */
  keep: number;
}

export const SILENCE_PRESETS = [
  { id: 'long', label: 'Only long gaps', minPause: 2, keep: 0.5 },
  { id: 'pauses', label: 'Every pause over a second', minPause: 1, keep: 0.3 },
  { id: 'tight', label: 'Tighten speech', minPause: 0.3, keep: 0.1 },
] as const;

export const NOISE_FLOORS = [
  { id: 'quiet', label: 'Quiet background', db: -50 },
  { id: 'noisy', label: 'Some background noise', db: -35 },
] as const;

export function silenceFilters(rule: PauseRule, thresholdDb: number): string[] {
  const keep = t(Math.min(rule.keep, rule.minPause / 2));
  const th = `${t(thresholdDb)}dB`;
  return [
    `silenceremove=start_periods=1:start_threshold=${th}:start_silence=${keep}` +
      `:stop_periods=-1:stop_duration=${t(rule.minPause)}:stop_threshold=${th}:stop_silence=${keep}`,
  ];
}
