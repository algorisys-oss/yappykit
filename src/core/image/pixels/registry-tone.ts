/**
 * Tone effects for the image-effect worker. Spread into EFFECTS in ./registry,
 * kept in its own file so tools can be added here without touching the core
 * table. Each entry: (raster, param) => raster, from ./effects-tone.
 *
 * None of these looks at a neighbourhood, so none needs a radius scaled to
 * the image. The vignette depends on position, but it measures from the
 * image's own width and height, so the preview still matches the download.
 * Every parameter is plain data (numbers, strings, arrays) because it is
 * posted to the worker.
 */
import type { Raster } from './raster';
import {
  autoGamma,
  colorize,
  duotone,
  gamma,
  hueShift,
  simulateCvd,
  solarize,
  vignette,
  type ColourVision,
  type Rgb,
} from './effects-tone';

export const TONE_EFFECTS = {
  /** Channel values above this level (0 to 255) are inverted. */
  solarize: (r: Raster, level: number) => solarize(r, level),
  /** Above 1 brightens the midtones; 'auto' moves the mean luma towards mid-grey. */
  gamma: (r: Raster, g: number | 'auto') => gamma(r, g === 'auto' ? autoGamma(r) : g),
  /** Degrees around the HSL colour wheel. */
  hueShift: (r: Raster, degrees: number) => hueShift(r, degrees),
  /** -1 to 1: above 0 darkens the edges, below 0 lightens them. */
  vignette: (r: Raster, amount: number) => vignette(r, amount),
  duotone: (r: Raster, pair: { dark: Rgb; light: Rgb }) => duotone(r, pair),
  colorize: (r: Raster, tint: { colour: Rgb; amount: number }) => colorize(r, tint),
  colorBlindness: (r: Raster, kind: ColourVision) => simulateCvd(r, kind),
} satisfies Record<string, (r: Raster, p: never) => Raster>;
