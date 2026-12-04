/**
 * Fluid sizes: a CSS clamp() that grows in a straight line from one size at a
 * narrow screen to another at a wide one, and holds still outside that range.
 *
 * The preferred value is written as rem + vw, never vw alone. Browser zoom
 * makes CSS pixels bigger but shrinks the viewport in CSS pixels by the same
 * factor, so a vw-only size cannot grow when someone zooms in. The rem term is
 * what lets text reach twice its size (WCAG 1.4.4); zoomToDouble checks it does.
 */
import { cssNumber } from './length';

export interface FluidSpec {
  /** Size in px at the narrow screen. */
  minSize: number;
  /** Size in px at the wide screen. */
  maxSize: number;
  /** Narrow screen width in px. */
  minViewport: number;
  /** Wide screen width in px. */
  maxViewport: number;
  /** Root font size in px, which rem is measured against. */
  root: number;
}

function check(s: FluidSpec): void {
  if (![s.minSize, s.maxSize, s.minViewport, s.maxViewport, s.root].every((n) => Number.isFinite(n) && n > 0)) {
    throw new Error('Every size and screen width must be more than zero.');
  }
  if (s.minViewport >= s.maxViewport) throw new Error('The first screen width must be narrower than the second.');
}

export function fluidClamp(s: FluidSpec): { css: string; slopeVw: number; interceptPx: number } {
  check(s);
  const slope = (s.maxSize - s.minSize) / (s.maxViewport - s.minViewport);
  const interceptPx = s.minSize - slope * s.minViewport;
  const slopeVw = slope * 100;
  const rem = (px: number) => `${cssNumber(px / s.root)}rem`;
  if (s.minSize === s.maxSize) return { css: rem(s.minSize), slopeVw: 0, interceptPx };
  const sign = slopeVw < 0 ? '-' : '+';
  const preferred = `${rem(interceptPx)} ${sign} ${cssNumber(Math.abs(slopeVw), 4)}vw`;
  // clamp() needs its smaller bound first, which is the max size when it shrinks.
  const lo = Math.min(s.minSize, s.maxSize);
  const hi = Math.max(s.minSize, s.maxSize);
  return { css: `clamp(${rem(lo)}, ${preferred}, ${rem(hi)})`, slopeVw, interceptPx };
}

/** The size in px the clamp gives on a screen `viewport` px wide, at 100% zoom. */
export function fluidSizeAt(s: FluidSpec, viewport: number): number {
  const slope = (s.maxSize - s.minSize) / (s.maxViewport - s.minViewport);
  const preferred = s.minSize + slope * (viewport - s.minViewport);
  return Math.min(Math.max(s.minSize, s.maxSize), Math.max(Math.min(s.minSize, s.maxSize), preferred));
}

/** The zoom steps Chrome, Edge and Firefox offer above 100%. Safari stops at 300%. */
export const ZOOM_LEVELS = [1.1, 1.25, 1.5, 1.75, 2, 2.5, 3, 4, 5] as const;

/**
 * The lowest browser zoom that shows the text at twice its unzoomed size on
 * every screen from 320 to 3840 px wide, or passes: false when even 500% does
 * not. At zoom z on a screen W px wide, the viewport is W / z CSS px and each
 * CSS px is z screen px, so the text appears at z * size(W / z).
 */
export function zoomToDouble(s: FluidSpec): { passes: boolean; zoom: number | null } {
  check(s);
  let worst = 0;
  for (let w = 320; w <= 3840; w += 4) {
    const target = 2 * fluidSizeAt(s, w) - 1e-9;
    const z = ZOOM_LEVELS.find((level) => level * fluidSizeAt(s, w / level) >= target);
    if (z === undefined) return { passes: false, zoom: null };
    worst = Math.max(worst, z);
  }
  return { passes: true, zoom: worst };
}
