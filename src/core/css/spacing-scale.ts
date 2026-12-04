/**
 * A spacing scale from the smallest gap to the largest, every value on a grid.
 *
 * "even" adds the same amount each step, which suits padding inside a
 * component. "growing" multiplies by the same factor, which keeps the small
 * steps close together and the large ones far apart, as layout gaps want.
 * Snapping can land two steps on one grid line; those are merged and counted.
 */
import { cssNumber } from './length';

export interface SpacingSpec {
  smallest: number;
  largest: number;
  steps: number;
  growth: 'even' | 'growing';
  /** The grid in px, such as 4 or 8. 1 keeps whole pixels. */
  snap: number;
}

export function spacingScale(s: SpacingSpec): { values: number[]; merged: number } {
  if (!(s.smallest > 0 && s.snap > 0)) throw new Error('The smallest space and the grid must be more than zero.');
  if (!(s.largest > s.smallest)) throw new Error('The largest space must be bigger than the smallest.');
  if (!(Number.isInteger(s.steps) && s.steps >= 2 && s.steps <= 20)) throw new Error('Choose 2 to 20 steps.');
  const values: number[] = [];
  for (let i = 0; i < s.steps; i++) {
    const t = i / (s.steps - 1);
    const raw = s.growth === 'even' ? s.smallest + (s.largest - s.smallest) * t : s.smallest * (s.largest / s.smallest) ** t;
    const snapped = Math.max(s.snap, Math.round(raw / s.snap) * s.snap);
    if (values[values.length - 1] !== snapped) values.push(snapped);
  }
  return { values, merged: s.steps - values.length };
}

export function spacingCss(values: readonly number[], unit: 'rem' | 'px', root: number): string {
  const lines = values.map((v, i) => `  --space-${i + 1}: ${unit === 'rem' ? `${cssNumber(v / root)}rem` : `${cssNumber(v, 2)}px`};`);
  return [':root {', ...lines, '}'].join('\n');
}
