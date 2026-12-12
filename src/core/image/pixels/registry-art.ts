/**
 * Dither, pixel sort and fisheye for the image-effect worker. Spread into
 * EFFECTS in ./registry. The dither dot is a percentage of the long side, as
 * the texture sizes are, so the 800 px preview matches the full-size download.
 */
import type { Raster } from './raster';
import { dither, fisheye, pixelSort, type DitherMethod, type DitherPalette, type PixelSortOptions } from './effects-art';

const longSide = (r: Raster) => Math.max(r.width, r.height);

export const ART_EFFECTS = {
  /** Dot size as a percentage of the long side, at least one pixel. */
  dither: (r: Raster, p: { palette: DitherPalette; method: DitherMethod; dot: number }) =>
    dither(r, { palette: p.palette, method: p.method, dot: Math.max(1, Math.round((p.dot / 100) * longSide(r))) }),
  pixelSort: (r: Raster, p: PixelSortOptions) => pixelSort(r, p),
  /** Positive bulges, negative pinches. */
  fisheye: (r: Raster, strength: number) => fisheye(r, strength),
} satisfies Record<string, (r: Raster, p: never) => Raster>;
