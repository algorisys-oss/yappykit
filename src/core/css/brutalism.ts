/**
 * Neo-brutalism: flat colour, a thick dark border and a hard shadow with no
 * blur, offset down and to the right. On hover the element moves into its
 * shadow (or away from it), which is what makes it feel like a physical key.
 */
import { contrastOf } from './colour';
import type { StateRules } from './states';

export interface BrutalSpec {
  fill: string;
  /** Border, shadow and text colour. One ink is the look. */
  ink: string;
  border: number;
  /** Shadow offset in px. */
  offset: number;
  radius: number;
  motion: 'press' | 'lift' | 'none';
}

export interface BrutalPreset {
  name: string;
  spec: BrutalSpec;
}

const hard = (o: number, ink: string) => (o <= 0 ? 'none' : `${o}px ${o}px 0 0 ${ink}`);
const move = (o: number) => `transform: translate(${o}px, ${o}px)`;

export function brutalRules(spec: BrutalSpec): StateRules {
  const o = Math.max(0, spec.offset);
  const half = Math.round(o / 2);
  const base = [
    `background: ${spec.fill}`,
    `color: ${spec.ink}`,
    `border: ${spec.border}px solid ${spec.ink}`,
    spec.radius > 0 ? `border-radius: ${spec.radius}px` : '',
    `box-shadow: ${hard(o, spec.ink)}`,
    spec.motion === 'none' ? '' : 'transition: transform 0.1s ease, box-shadow 0.1s ease',
  ].filter(Boolean);
  const hover =
    spec.motion === 'press'
      ? [move(o - half), `box-shadow: ${hard(half, spec.ink)}`]
      : spec.motion === 'lift'
        ? [move(-2), `box-shadow: ${hard(o + 2, spec.ink)}`]
        : [];
  const active = spec.motion === 'none' ? [] : [move(o), 'box-shadow: none'];
  return {
    base,
    hover,
    // The ink outline, set off from the shadow, stays visible on any fill.
    focusVisible: [`outline: 3px solid ${spec.ink}`, 'outline-offset: 4px'],
    active,
    reducedMotion: spec.motion !== 'none',
  };
}

export function brutalTextContrast(spec: BrutalSpec): number | null {
  return contrastOf(spec.ink, spec.fill);
}

const P = (name: string, fill: string, ink = '#111111', radius = 0, offset = 6): BrutalPreset => ({
  name,
  spec: { fill, ink, border: 3, offset, radius, motion: 'press' },
});

export const BRUTAL_PRESETS: readonly BrutalPreset[] = [
  P('Lemon', '#ffde59'),
  P('Bubblegum', '#ff90e8', '#111111', 8),
  P('Mint', '#7df9c1', '#111111', 12),
  P('Sky', '#88d8ff', '#111111', 0, 8),
  P('Paper', '#ffffff', '#111111', 4, 4),
  P('Ink', '#111111', '#ffde59', 0, 6),
];
