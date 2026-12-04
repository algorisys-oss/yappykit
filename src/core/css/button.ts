/**
 * A button in four looks, each with the states a real button needs: rest,
 * hover, keyboard focus and press.
 *
 * The focus ring is not optional and not a setting that can be turned off.
 * Removing the browser's outline without drawing another is the most common
 * way a generated button locks out keyboard users, so every variant gets a
 * 3px outline on :focus-visible in a colour checked against the page.
 */
import { contrastOf, parseHex, rgba, shade, type Layered } from './colour';
import { relativeLuminance } from '../color/palette';
import { brutalRules } from './brutalism';
import type { StateRules } from './states';

export type ButtonVariant = 'solid' | 'outline' | 'soft' | 'brutal';

export interface ButtonSpec {
  variant: ButtonVariant;
  /** The button's colour: its fill, its outline or its tint. */
  color: string;
  label: string;
  /** The background the button sits on, for the contrast checks. */
  page: string;
  ring: string;
  radius: number;
  padY: number;
  padX: number;
  fontSize: number;
}

export interface ButtonPreset {
  name: string;
  spec: ButtonSpec;
}

const SOFT = 0.15;
const SOFT_HOVER = 0.25;
const OUTLINE_HOVER = 0.1;

/** Darker on hover, unless the colour is already near black, where darker would not show. */
function hoverFill(color: string): string {
  const rgb = parseHex(color);
  return rgb && relativeLuminance(rgb) < 0.05 ? shade(color, 0.15) : shade(color, -0.12);
}

export function buttonRules(spec: ButtonSpec): StateRules {
  const common = [
    'display: inline-flex',
    'align-items: center',
    'justify-content: center',
    `padding: ${spec.padY}px ${spec.padX}px`,
    `font-size: ${spec.fontSize}px`,
    'font-weight: 600',
    'line-height: 1.2',
    'cursor: pointer',
  ];
  const focusVisible = [`outline: 3px solid ${spec.ring}`, 'outline-offset: 2px'];
  const radius = spec.radius > 0 ? `border-radius: ${spec.radius}px` : '';

  if (spec.variant === 'brutal') {
    const b = brutalRules({ fill: spec.color, ink: spec.label, border: 2, offset: 4, radius: spec.radius, motion: 'press' });
    return { ...b, base: [...common, ...b.base], focusVisible };
  }

  const transition = 'transition: background-color 0.15s ease, border-color 0.15s ease, transform 0.1s ease';
  const press = ['transform: translateY(1px)'];
  if (spec.variant === 'solid') {
    const h = hoverFill(spec.color);
    return {
      base: [...common, `background: ${spec.color}`, `color: ${spec.label}`, `border: 2px solid ${spec.color}`, radius, transition].filter(Boolean),
      hover: [`background: ${h}`, `border-color: ${h}`],
      focusVisible,
      active: press,
      reducedMotion: true,
    };
  }
  if (spec.variant === 'outline') {
    return {
      base: [...common, 'background: transparent', `color: ${spec.label}`, `border: 2px solid ${spec.color}`, radius, transition].filter(Boolean),
      hover: [`background: ${rgba(spec.color, OUTLINE_HOVER)}`],
      focusVisible,
      active: press,
      reducedMotion: true,
    };
  }
  return {
    base: [...common, `background: ${rgba(spec.color, SOFT)}`, `color: ${spec.label}`, 'border: 2px solid transparent', radius, transition].filter(
      Boolean,
    ),
    hover: [`background: ${rgba(spec.color, SOFT_HOVER)}`],
    focusVisible,
    active: press,
    reducedMotion: true,
  };
}

/** What the label is read against, at rest and on hover. */
function backgrounds(spec: ButtonSpec): [string | Layered, string | Layered] {
  switch (spec.variant) {
    case 'solid':
      return [spec.color, hoverFill(spec.color)];
    case 'brutal':
      return [spec.color, spec.color];
    case 'outline':
      return [spec.page, { color: spec.color, alpha: OUTLINE_HOVER, over: spec.page }];
    case 'soft':
      return [
        { color: spec.color, alpha: SOFT, over: spec.page },
        { color: spec.color, alpha: SOFT_HOVER, over: spec.page },
      ];
  }
}

/** Label contrast at rest and on hover, and the focus ring against the page. Null when a colour is not hex. */
export function buttonChecks(spec: ButtonSpec): { label: number; hover: number; ring: number } | null {
  const [rest, hover] = backgrounds(spec);
  const label = contrastOf(spec.label, rest);
  const onHover = contrastOf(spec.label, hover);
  const ring = contrastOf(spec.ring, spec.page);
  return label === null || onHover === null || ring === null ? null : { label, hover: onHover, ring };
}

const P = (name: string, s: Partial<ButtonSpec> & Pick<ButtonSpec, 'variant' | 'color' | 'label'>): ButtonPreset => ({
  name,
  spec: { page: '#ffffff', ring: '#1b1f3b', radius: 8, padY: 12, padX: 20, fontSize: 16, ...s },
});

export const BUTTON_PRESETS: readonly ButtonPreset[] = [
  P('Primary', { variant: 'solid', color: '#3d5afe', label: '#ffffff' }),
  P('Dark', { variant: 'solid', color: '#111827', label: '#ffffff' }),
  P('Blue outline', { variant: 'outline', color: '#1d4ed8', label: '#1d4ed8' }),
  P('Soft green', { variant: 'soft', color: '#16a34a', label: '#14532d' }),
  P('Danger pill', { variant: 'solid', color: '#b91c1c', label: '#ffffff', radius: 999, padX: 24 }),
  P('Lemon brutal', { variant: 'brutal', color: '#ffde59', label: '#111111', ring: '#111111', radius: 0 }),
  P('Night', { variant: 'solid', color: '#fbbf24', label: '#111827', page: '#0f172a', ring: '#fbbf24' }),
];
