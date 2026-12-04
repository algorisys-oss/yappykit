/**
 * Texture effects for the image-effect worker. Spread into EFFECTS in ./registry,
 * kept in its own file so tools can be added here without touching the core
 * table. Each entry: (raster, param) => raster, from ./effects-texture.
 *
 * Sizes are a percentage of the image's long side, as for blur in ./registry,
 * so the 800 px preview shows the same look as the full-size download.
 */
import type { Raster } from './raster';
import { edges, emboss, grain, halftone, pixelate, sketch, type EdgeMode, type HalftoneMode, type LightFrom } from './effects-texture';

const longSide = (r: Raster) => Math.max(r.width, r.height);
/** A share of the long side in whole pixels, at least one. */
const steps = (r: Raster, percent: number) => Math.max(1, Math.round((percent / 100) * longSide(r)));

export const TEXTURE_EFFECTS = {
  /** Kernel step as a percentage of the long side. */
  emboss: (r: Raster, p: { from: LightFrom; depth: number; size: number }) => emboss(r, p.from, p.depth, steps(r, p.size)),
  /** Line width as a percentage of the long side. */
  edges: (r: Raster, p: { mode: EdgeMode; gain: number; size: number }) => edges(r, p.mode, p.gain, steps(r, p.size)),
  /** Grain size as a percentage of the long side; strength in levels of 255. */
  grain: (r: Raster, p: { strength: number; size: number }) => grain(r, p.strength, (p.size / 100) * longSide(r)),
  /** Block size as a percentage of the long side. */
  pixelate: (r: Raster, percent: number) => pixelate(r, steps(r, percent)),
  /** Dot cell as a percentage of the long side, never under 2 px, where a dot stops being round. */
  halftone: (r: Raster, p: { mode: HalftoneMode; size: number }) =>
    halftone(r, p.mode, Math.max(2, (p.size / 100) * longSide(r))),
  /** Blur radius as a percentage of the long side. */
  sketch: (r: Raster, p: { radius: number; depth: number }) => sketch(r, Math.max(0.5, (p.radius / 100) * longSide(r)), p.depth),
} satisfies Record<string, (r: Raster, p: never) => Raster>;
