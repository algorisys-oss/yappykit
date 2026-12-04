/**
 * box-shadow and text-shadow as a list of layers. The first layer is drawn on
 * top, which is the order CSS paints them in, so the list in the controls reads
 * the same as the value it writes.
 */
import { rgba } from './colour';

export interface ShadowLayer {
  x: number;
  y: number;
  blur: number;
  /** box-shadow only. */
  spread: number;
  color: string;
  /** 0 to 100. */
  opacity: number;
  /** box-shadow only. */
  inset: boolean;
}

export interface ShadowPreset {
  name: string;
  layers: ShadowLayer[];
}

const px = (n: number) => (n === 0 ? '0' : `${Math.round(n * 100) / 100}px`);
const tone = (l: ShadowLayer) => rgba(l.color, l.opacity / 100);

export function boxShadowValue(layers: readonly ShadowLayer[]): string {
  if (layers.length === 0) return 'none';
  return layers
    .map((l) => `${l.inset ? 'inset ' : ''}${px(l.x)} ${px(l.y)} ${px(Math.max(0, l.blur))} ${px(l.spread)} ${tone(l)}`)
    .join(', ');
}

export function textShadowValue(layers: readonly ShadowLayer[]): string {
  if (layers.length === 0) return 'none';
  return layers.map((l) => `${px(l.x)} ${px(l.y)} ${px(Math.max(0, l.blur))} ${tone(l)}`).join(', ');
}

const L = (x: number, y: number, blur: number, spread: number, color: string, opacity: number, inset = false): ShadowLayer => ({
  x,
  y,
  blur,
  spread,
  color,
  opacity,
  inset,
});

/** Solid depth: one hard layer per pixel, so the letters look cut from a block. */
export function extrude(depth: number, color: string, opacity = 100): ShadowLayer[] {
  return Array.from({ length: Math.max(0, Math.round(depth)) }, (_, i) => L(i + 1, i + 1, 0, 0, color, opacity));
}

export const BOX_SHADOW_PRESETS: readonly ShadowPreset[] = [
  { name: 'Subtle', layers: [L(0, 1, 3, 0, '#0f172a', 10), L(0, 1, 2, -1, '#0f172a', 10)] },
  { name: 'Card', layers: [L(0, 4, 6, -1, '#0f172a', 10), L(0, 2, 4, -2, '#0f172a', 10)] },
  { name: 'Floating', layers: [L(0, 20, 25, -5, '#0f172a', 10), L(0, 8, 10, -6, '#0f172a', 10)] },
  {
    name: 'Layered soft',
    layers: [L(0, 1, 1, 0, '#0f172a', 8), L(0, 2, 2, 0, '#0f172a', 8), L(0, 4, 4, 0, '#0f172a', 8), L(0, 8, 8, 0, '#0f172a', 8), L(0, 16, 16, 0, '#0f172a', 8)],
  },
  { name: 'Coloured glow', layers: [L(0, 10, 30, -8, '#3d5afe', 55)] },
  { name: 'Hard offset', layers: [L(6, 6, 0, 0, '#111111', 100)] },
  { name: 'Inset well', layers: [L(0, 2, 6, 0, '#0f172a', 20, true)] },
  { name: 'Ring', layers: [L(0, 0, 0, 3, '#3d5afe', 100), L(0, 0, 0, 6, '#3d5afe', 25)] },
];

export const TEXT_SHADOW_PRESETS: readonly ShadowPreset[] = [
  { name: 'Soft drop', layers: [L(0, 2, 4, 0, '#000000', 30)] },
  { name: 'Lifted', layers: [L(0, 1, 0, 0, '#ffffff', 60), L(0, 4, 12, 0, '#000000', 35)] },
  { name: '3D block', layers: extrude(6, '#7a3e00') },
  { name: 'Neon', layers: [L(0, 0, 4, 0, '#ffffff', 90), L(0, 0, 12, 0, '#ff3cac', 100), L(0, 0, 24, 0, '#ff3cac', 80)] },
  {
    name: 'Outline',
    layers: [L(-2, -2, 0, 0, '#111111', 100), L(2, -2, 0, 0, '#111111', 100), L(-2, 2, 0, 0, '#111111', 100), L(2, 2, 0, 0, '#111111', 100)],
  },
  { name: 'Hard offset', layers: [L(4, 4, 0, 0, '#111111', 100)] },
  { name: 'Retro', layers: [L(3, 3, 0, 0, '#ff6b6b', 100), L(6, 6, 0, 0, '#4ecdc4', 100)] },
];
