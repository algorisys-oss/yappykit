/**
 * The named looks on the Image Effects page: one or more for every effect in
 * EFFECTS, each run through the `look` entry in ./registry-texture. The test
 * beside this file fails when an effect is added to EFFECTS without a look
 * here, so the gallery keeps offering everything the site can do.
 *
 * Parameters match a preset of the effect's own tool page where there is one,
 * so a look found here comes out the same on that page.
 */
import type { EffectId, EffectParam } from './registry';
import type { Look } from './registry';

export interface GalleryLook {
  label: string;
  hint: string;
  value: Look;
}

/** Checks the parameter against the effect's own type, then forgets it for the shared list. */
const look = <E extends Exclude<EffectId, 'look'>>(label: string, effect: E, param: EffectParam<E>, hint: string): GalleryLook => ({
  label,
  hint,
  value: { effect, param },
});

export const LOOKS: readonly GalleryLook[] = [
  look('Black and white', 'grayscale', 1, 'Each colour becomes the grey of its brightness.'),
  look('Sepia', 'sepia', 1, 'Shades of brown, like a print from 1900.'),
  look('Toned brown', 'colorize', { colour: [176, 122, 70], amount: 1 }, 'The whole picture in shades of one warm brown.'),
  look('Cyanotype blue', 'colorize', { colour: [40, 95, 170], amount: 1 }, 'The deep blue of a blueprint.'),
  look('Navy and coral', 'duotone', { dark: [27, 38, 79], light: [255, 138, 101] }, 'Two colours only, for shadows and highlights.'),
  look('Negative', 'invert', 'colour', 'Each colour becomes its opposite.'),
  look('Solarized', 'solarize', 128, 'The bright half of every tone folds back to dark.'),
  look('Opposite colours', 'hueShift', 180, 'Every colour turned half way round the colour wheel.'),
  look('Brighter midtones', 'gamma', 1.3, 'A gentle lift for a dull photo; black and white stay put.'),
  look('Dark corners', 'vignette', 0.55, 'Corners darken and draw the eye to the middle.'),
  look('Poster', 'posterize', 6, 'Flat areas of colour, like a screen print.'),
  look('Ink on paper', 'threshold', 'auto', 'Pure black and white, with the cut-off found for you.'),
  look('Soft focus', 'blur', 1, 'Shapes and colours stay; detail is gone.'),
  look('Crisp', 'sharpen', { amount: 1, radius: 0.15 }, 'Edges pushed apart so detail stands out.'),
  look('Relief', 'emboss', { from: 'top-left', depth: 1, size: 0.1 }, 'Grey relief, as if pressed into metal.'),
  look('Outlines', 'edges', { mode: 'dark-on-white', gain: 2, size: 0.1 }, 'Only the edges, drawn dark on white.'),
  look('Neon edges', 'edges', { mode: 'colour', gain: 2, size: 0.1 }, 'Edges in their own colours on black.'),
  look('Pencil sketch', 'sketch', { radius: 0.6, depth: 1 }, 'Grey pencil lines on white paper.'),
  look('Film grain', 'grain', { strength: 20, size: 0.18 }, 'Fine monochrome grain, like fast film.'),
  look('Newspaper dots', 'halftone', { mode: 'mono', size: 1.2 }, 'Black dots that grow with the darkness.'),
  look('Comic book dots', 'halftone', { mode: 'cmyk', size: 1.5 }, 'Cyan, magenta, yellow and black dots.'),
  look('1-bit dither', 'dither', { palette: 'bw', method: 'atkinson', dot: 0.15 }, 'Black and white dots, like an early Mac screen.'),
  look('Handheld green', 'dither', { palette: 'handheld', method: 'ordered', dot: 0.4 }, 'Four shades of green in a regular dot pattern.'),
  look('Pixel sort', 'pixelSort', { by: 'brightness', axis: 'columns', low: 60, high: 200 }, 'Midtones melt downwards into streaks.'),
  look('Fisheye', 'fisheye', 0.8, 'The middle bulges like a fisheye lens.'),
  look('Pixel blocks', 'pixelate', 3, 'Big square blocks, like an old video game.'),
  look('Colour-blind view', 'colorBlindness', 'deuteranopia', 'How the picture looks with the most common colour blindness.'),
];
