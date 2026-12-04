/**
 * Neumorphism: a shape the same colour as its background, picked out only by
 * a light shadow on one side and a dark one on the other.
 *
 * That is also its accessibility problem. The edge of the shape is a shadow
 * fading into a surface of the same colour, so its contrast is low by design.
 * neuEdgeContrast measures it and visibleBorder offers the fix: a 1px border
 * in the same hue that reaches the 3:1 WCAG asks of a control's boundary.
 */
import { toHex } from '../color/palette';
import { contrastOf, parseHex, shade } from './colour';

export type NeuShape = 'flat' | 'convex' | 'concave' | 'pressed';

export interface NeuSpec {
  /** The surface colour: the page and the shape share it. */
  base: string;
  /** Shadow offset in px. */
  distance: number;
  blur: number;
  /** How far the shadows move from the base, as a percentage of each channel, 0 to 100. */
  intensity: number;
  shape: NeuShape;
  radius: number;
  /** Add a border that passes 3:1. */
  border: boolean;
}

export interface NeuPreset {
  name: string;
  spec: NeuSpec;
}

/**
 * Each channel scaled by a factor, capped at 255. Scaling rather than mixing
 * towards white is what lets a pale surface get a pure white highlight at the
 * usual 15%, the look the style is known for.
 */
function scale(color: string, factor: number): string {
  const rgb = parseHex(color);
  return rgb ? toHex({ r: rgb.r * factor, g: rgb.g * factor, b: rgb.b * factor }) : color;
}

export function neuShades(base: string, intensity: number): { light: string; dark: string } {
  const t = intensity / 100;
  return { light: scale(base, 1 + t), dark: scale(base, 1 - t) };
}

export function neuDeclarations(spec: NeuSpec): string[] {
  const { light, dark } = neuShades(spec.base, spec.intensity);
  const d = spec.distance;
  const inset = spec.shape === 'pressed' ? 'inset ' : '';
  const t = spec.intensity / 200;
  const background =
    spec.shape === 'convex'
      ? `linear-gradient(145deg, ${scale(spec.base, 1 + t)}, ${scale(spec.base, 1 - t)})`
      : spec.shape === 'concave'
        ? `linear-gradient(145deg, ${scale(spec.base, 1 - t)}, ${scale(spec.base, 1 + t)})`
        : spec.base;
  return [
    `border-radius: ${spec.radius}px`,
    `background: ${background}`,
    `box-shadow: ${inset}${d}px ${d}px ${spec.blur}px ${dark}, ${inset}${-d}px ${-d}px ${spec.blur}px ${light}`,
    spec.border ? `border: 1px solid ${visibleBorder(spec.base)}` : '',
  ].filter(Boolean);
}

/**
 * The strongest contrast anywhere on the shape's edge: the dark shadow at its
 * densest, against the surface. The rest of the shadow is fainter still.
 */
export function neuEdgeContrast(spec: NeuSpec): number | null {
  return contrastOf(neuShades(spec.base, spec.intensity).dark, spec.base);
}

/** The lightest shade of the base, darker or lighter, that stands 3:1 off it. */
export function visibleBorder(base: string): string {
  const darkFirst = (contrastOf(base, '#000000') ?? 0) >= (contrastOf(base, '#ffffff') ?? 0);
  for (const sign of darkFirst ? [-1, 1] : [1, -1]) {
    for (let i = 1; i <= 50; i++) {
      const c = shade(base, (sign * i) / 50);
      if ((contrastOf(c, base) ?? 0) >= 3) return c;
    }
  }
  return darkFirst ? '#000000' : '#ffffff';
}

export const NEU_PRESETS: readonly NeuPreset[] = [
  { name: 'Soft grey', spec: { base: '#e0e5ec', distance: 10, blur: 20, intensity: 15, shape: 'flat', radius: 24, border: false } },
  { name: 'Pressed well', spec: { base: '#e0e5ec', distance: 6, blur: 12, intensity: 15, shape: 'pressed', radius: 24, border: false } },
  { name: 'Convex knob', spec: { base: '#e0e5ec', distance: 12, blur: 24, intensity: 15, shape: 'convex', radius: 999, border: false } },
  { name: 'Night', spec: { base: '#2b2f36', distance: 8, blur: 16, intensity: 30, shape: 'flat', radius: 20, border: false } },
  { name: 'Blush', spec: { base: '#f6d5dc', distance: 9, blur: 18, intensity: 12, shape: 'concave', radius: 28, border: false } },
  { name: 'Accessible', spec: { base: '#e0e5ec', distance: 10, blur: 20, intensity: 15, shape: 'flat', radius: 24, border: true } },
];
