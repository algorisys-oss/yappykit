/** Fading the start in and the end out. */
import { t } from '../video/encode';

const len = (x: number) => (Number.isFinite(x) && x > 0 ? x : 0);

/**
 * Fades that overlap would fight over the same samples, so when together they
 * are longer than the file both shrink in proportion and meet in the middle.
 */
export function fitFades(fadeIn: number, fadeOut: number, duration: number): { fadeIn: number; fadeOut: number } {
  const a = len(fadeIn);
  const b = len(fadeOut);
  if (a + b <= duration || a + b === 0) return { fadeIn: a, fadeOut: b };
  const k = duration / (a + b);
  return { fadeIn: a * k, fadeOut: b * k };
}

export function fadeFilters(fadeIn: number, fadeOut: number, duration: number): string[] {
  const f = fitFades(fadeIn, fadeOut, duration);
  const out: string[] = [];
  if (f.fadeIn > 0) out.push(`afade=t=in:st=0:d=${t(f.fadeIn)}`);
  if (f.fadeOut > 0) out.push(`afade=t=out:st=${t(duration - f.fadeOut)}:d=${t(f.fadeOut)}`);
  return out;
}

export const FADE_PRESETS = [
  { value: '0', label: 'None' },
  { value: '0.5', label: 'Quick' },
  { value: '2', label: 'Gentle' },
  { value: '5', label: 'Slow' },
] as const;
