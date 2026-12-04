/**
 * A modular type scale: each step is the one below it times the same ratio.
 * The preset ratios carry the musical names designers know them by.
 */
import { cssNumber } from './length';

export const TYPE_RATIOS = [
  { ratio: 1.067, name: 'Minor second' },
  { ratio: 1.125, name: 'Major second' },
  { ratio: 1.2, name: 'Minor third' },
  { ratio: 1.25, name: 'Major third' },
  { ratio: 1.333, name: 'Perfect fourth' },
  { ratio: 1.414, name: 'Augmented fourth' },
  { ratio: 1.5, name: 'Perfect fifth' },
  { ratio: 1.618, name: 'Golden ratio' },
] as const;

export type TypeRatio = (typeof TYPE_RATIOS)[number];

export interface TypeStep {
  step: number;
  name: string;
  px: number;
}

/** The names Tailwind-style utilities use: sm and xs below the base, lg, xl, 2xl above it. */
export function stepName(step: number): string {
  if (step === 0) return 'base';
  if (step === -1) return 'sm';
  if (step === 1) return 'lg';
  if (step === -2) return 'xs';
  if (step === 2) return 'xl';
  return step < 0 ? `${-step - 1}xs` : `${step - 1}xl`;
}

export function typeScale(o: { base: number; ratio: number; up: number; down: number }): TypeStep[] {
  if (!(o.base > 0)) throw new Error('The base size must be more than zero.');
  if (!(o.ratio > 1)) throw new Error('The ratio must be more than 1, or every step would be the same size.');
  const steps: TypeStep[] = [];
  for (let step = -o.down; step <= o.up; step++) steps.push({ step, name: stepName(step), px: o.base * o.ratio ** step });
  return steps;
}

/** The ratio that takes `base` to `largest` in `steps` steps. */
export function ratioToReach(base: number, largest: number, steps: number): number {
  if (!(base > 0)) throw new Error('The base size must be more than zero.');
  if (!(largest > base)) throw new Error('The largest heading must be bigger than the base size.');
  if (!(steps >= 1)) throw new Error('There must be at least one step up.');
  return (largest / base) ** (1 / steps);
}

/** The preset closest to a ratio, measured as a ratio so 1.6 is nearer 1.618 than 1.5. */
export function nearestPreset(ratio: number): TypeRatio {
  let best: TypeRatio = TYPE_RATIOS[0];
  for (const r of TYPE_RATIOS) if (Math.abs(Math.log(r.ratio / ratio)) < Math.abs(Math.log(best.ratio / ratio))) best = r;
  return best;
}

export function typeScaleCss(steps: readonly TypeStep[], unit: 'rem' | 'px', root: number): string {
  const lines = steps.map((s) => `  --text-${s.name}: ${unit === 'rem' ? `${cssNumber(s.px / root)}rem` : `${cssNumber(s.px, 2)}px`};`);
  return [':root {', ...lines, '}'].join('\n');
}
