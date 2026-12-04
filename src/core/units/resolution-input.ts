/**
 * Reading a resolution as people write it ("1920x1080", "3,840 × 2,160",
 * "4K"), and the physical size of a screen from its diagonal. The arithmetic
 * of ratio, density and print size lives in ./resolution.
 */
import { pixelDensity } from './resolution';

const CM_PER_IN = 2.54;

/** The names screens and video are sold by. 4K here is UHD, the consumer meaning. */
const NAMED: Record<string, readonly [number, number]> = {
  '480p': [854, 480],
  '720p': [1280, 720],
  hd: [1280, 720],
  '1080p': [1920, 1080],
  'full hd': [1920, 1080],
  fhd: [1920, 1080],
  '1440p': [2560, 1440],
  qhd: [2560, 1440],
  '2k': [2560, 1440],
  '4k': [3840, 2160],
  uhd: [3840, 2160],
  '2160p': [3840, 2160],
  '8k': [7680, 4320],
};

const PAIR = /^([\d,]+(?:\.\d+)?)\s*(?:x|×|\*|by|,\s)\s*([\d,]+(?:\.\d+)?)\s*(?:px|pixels)?$/i;

export function parseResolution(text: string): { width: number; height: number } | null {
  const typed = text.trim().toLowerCase().replace(/\s+/g, ' ');
  if (typed === '') return null;
  const named = NAMED[typed];
  if (named) return { width: named[0], height: named[1] };
  const m = PAIR.exec(typed);
  if (!m) throw new Error('Type a width and a height, such as 1920 x 1080, or a name such as 4K.');
  const [width, height] = [m[1]!, m[2]!].map((s) => Number(s.replace(/,/g, '')));
  if (!(Number.isSafeInteger(width) && Number.isSafeInteger(height) && width! > 0 && height! > 0)) {
    throw new Error('Width and height must be whole numbers of pixels, more than zero.');
  }
  return { width: width!, height: height! };
}

/** Width and height of the visible area, assuming square pixels, as nearly every screen has. */
export function screenSize(width: number, height: number, diagonalIn: number) {
  const ppi = pixelDensity(width, height, diagonalIn);
  const widthIn = width / ppi;
  const heightIn = height / ppi;
  return { widthIn, heightIn, widthCm: widthIn * CM_PER_IN, heightCm: heightIn * CM_PER_IN };
}
