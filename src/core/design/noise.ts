/**
 * Noise and grain textures as one SVG tile: feTurbulence makes the noise, and
 * a colour matrix turns its red channel into the opacity of a single colour.
 *
 * The same SVG is the CSS snippet (as a data URI) and the source of the PNG
 * download, so the two always match. stitchTiles="stitch" makes the browser
 * adjust the noise so the right edge meets the left and the bottom the top,
 * which is what lets the tile repeat without seams. The filter region is set
 * to the tile exactly, since its default margin would shift the stitch.
 */
import { escapeHtml } from '../css/escape';
import { parseHex } from '../css/colour';
import { cssUrl } from './svg-uri';

export type NoiseKind = 'fine' | 'film' | 'paper';

/** Frequency is in cycles per pixel, so the grain looks the same size on any tile. */
export const NOISE_KINDS = [
  { value: 'fine', label: 'Fine grain', frequency: 0.85, octaves: 4 },
  { value: 'film', label: 'Film', frequency: 0.55, octaves: 3 },
  { value: 'paper', label: 'Paper', frequency: 0.04, octaves: 5 },
] as const satisfies ReadonlyArray<{ value: NoiseKind; label: string; frequency: number; octaves: number }>;

export interface NoiseSpec {
  kind: NoiseKind;
  /** 0 to 100. */
  strength: number;
  /** Hex. Anything else is read as black. */
  color: string;
  /** Painted under the grain; empty for none, so the texture can sit over anything. */
  background: string;
  /** Tile side in pixels. */
  size: number;
  tileable: boolean;
}

export const MIN_TILE = 16;
export const MAX_TILE = 1024;

export function checkTile(size: number): string | null {
  if (!Number.isInteger(size)) return 'The tile size must be a whole number of pixels.';
  if (size < MIN_TILE) return `The tile must be at least ${MIN_TILE} pixels.`;
  if (size > MAX_TILE) return `The tile can be up to ${MAX_TILE.toLocaleString('en')} pixels. A larger tile only repeats less often.`;
  return null;
}

const n = (v: number) => String(Math.round(v * 1000) / 1000 || 0);

export function noiseSvg(spec: NoiseSpec): string {
  const kind = NOISE_KINDS.find((k) => k.value === spec.kind) ?? NOISE_KINDS[0];
  const rgb = parseHex(spec.color) ?? { r: 0, g: 0, b: 0 };
  const f = Math.max(0, Math.min(100, spec.strength)) / 100;
  // Turbulence values sit around the middle, so the red channel is stretched
  // four times about 0.375 to get grain with real contrast, then scaled by strength.
  const matrix = [0, 0, 0, 0, rgb.r / 255, 0, 0, 0, 0, rgb.g / 255, 0, 0, 0, 0, rgb.b / 255, 4 * f, 0, 0, 0, -1.5 * f].map(n).join(' ');
  const s = spec.size;
  const bg = spec.background.trim();
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" width="${s}" height="${s}" viewBox="0 0 ${s} ${s}">` +
    `<filter id="n" x="0" y="0" width="100%" height="100%">` +
    `<feTurbulence type="fractalNoise" baseFrequency="${kind.frequency}" numOctaves="${kind.octaves}"${spec.tileable ? ' stitchTiles="stitch"' : ''}/>` +
    `<feColorMatrix values="${matrix}"/></filter>` +
    (bg ? `<rect width="100%" height="100%" fill="${escapeHtml(bg)}"/>` : '') +
    `<rect width="100%" height="100%" filter="url(#n)"/></svg>`
  );
}

export function noiseCss(spec: NoiseSpec): string {
  return [`background-image: ${cssUrl(noiseSvg(spec))};`, `background-size: ${spec.size}px ${spec.size}px;`, 'background-repeat: repeat;'].join('\n');
}

export function noiseName(spec: NoiseSpec): string {
  return `noise-${spec.kind}-${spec.size}.png`;
}
