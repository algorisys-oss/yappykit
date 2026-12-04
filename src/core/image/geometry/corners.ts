import type { CanvasPlan } from './plan';

/**
 * Rounded corners, sized from the short side so a preset looks the same on a
 * small icon and a large photo. A radius of half the short side is a pill (or
 * a circle on a square); anything larger would make the arcs overlap.
 */

export const CORNER_PRESETS = [
  { id: 'subtle', label: 'Subtle', fraction: 0.04 },
  { id: 'soft', label: 'Soft', fraction: 0.1 },
  // iOS draws its icon mask at about 22.5% of the side.
  { id: 'app', label: 'App icon', fraction: 0.225 },
  { id: 'pill', label: 'Pill', fraction: 0.5 },
] as const;

export type CornerPresetId = (typeof CORNER_PRESETS)[number]['id'];

export function cornerRadius(width: number, height: number, fraction: number): number {
  const half = Math.min(width, height) / 2;
  return Math.min(Math.floor(half), Math.max(0, Math.round(Math.min(width, height) * fraction)));
}

export function roundedPlan(width: number, height: number, radius: number): CanvasPlan {
  return {
    width,
    height,
    clip: { kind: 'round', radius: Math.max(0, Math.min(radius, Math.floor(Math.min(width, height) / 2))) },
    layers: [{ image: 0, dest: { x: 0, y: 0, w: width, h: height } }],
  };
}
