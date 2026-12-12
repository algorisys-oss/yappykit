/**
 * Every effect the image-effect worker can run, by id.
 *
 * Adding an effect is one entry here: its pure function from ./effects and
 * the parameter its presets carry. The worker, the main-thread fallback and
 * the page shell (src/components/ImageEffectTool.tsx) all dispatch through
 * this table, and the parameter type of each tool's presets is read from it.
 *
 * Effects that work over a neighbourhood (blur, sharpen) take their radius as
 * a percentage of the image's long side, not in pixels. The preview is a
 * downscaled copy, so a radius in pixels would look several times stronger
 * there than in the full-size download.
 */
import type { Raster } from './raster';
import { TONE_EFFECTS } from './registry-tone';
import { TEXTURE_EFFECTS } from './registry-texture';
import { ART_EFFECTS } from './registry-art';
import { blur, grayscale, invert, otsuLevel, posterize, sepia, sharpen, threshold } from './effects';

const longSide = (r: Raster) => Math.max(r.width, r.height);

export const EFFECTS = {
  grayscale: (r: Raster, amount: number) => grayscale(r, amount),
  sepia: (r: Raster, amount: number) => sepia(r, amount),
  invert: (r: Raster, mode: 'colour' | 'mono') => invert(r, mode),
  /** Sigma as a percentage of the long side. */
  blur: (r: Raster, percent: number) => blur(r, (percent / 100) * longSide(r)),
  /** Radius as a percentage of the long side, floored where a preview makes it sub-pixel. */
  sharpen: (r: Raster, p: { amount: number; radius: number }) =>
    sharpen(r, p.amount, Math.max(0.5, (p.radius / 100) * longSide(r))),
  posterize: (r: Raster, levels: number) => posterize(r, levels),
  threshold: (r: Raster, level: number | 'auto') => threshold(r, level === 'auto' ? otsuLevel(r) : level),
  ...TONE_EFFECTS,
  ...TEXTURE_EFFECTS,
  ...ART_EFFECTS,
  /**
   * Runs any other effect by id, so the Image Effects gallery can offer every
   * look through the one-effect page shell. It lives here, not with the
   * texture effects, because it needs EFFECTS itself.
   */
  look: (r: Raster, p: Look): Raster => {
    if (p.effect === 'look') throw new Error('A look cannot be another look.');
    return applyEffect(p.effect as EffectId, r, p.param as never);
  },
};

/** One look from the gallery: an effect id from EFFECTS and that effect's parameter. */
export interface Look {
  effect: string;
  param: unknown;
}

export type EffectId = keyof typeof EFFECTS;
export type EffectParam<E extends EffectId> = Parameters<(typeof EFFECTS)[E]>[1];

export function applyEffect<E extends EffectId>(id: E, raster: Raster, param: EffectParam<E>): Raster {
  const run = EFFECTS[id] as ((r: Raster, p: EffectParam<E>) => Raster) | undefined;
  if (!run) throw new Error(`Unknown effect "${String(id)}"`);
  return run(raster, param);
}

/** What the worker is sent: the effect, its parameter, and the pixels (transferred). */
export interface EffectRequest<E extends EffectId = EffectId> {
  effect: E;
  param: EffectParam<E>;
  raster: Raster;
}

export function runEffect(req: EffectRequest): Raster {
  return applyEffect(req.effect, req.raster, req.param as never);
}
