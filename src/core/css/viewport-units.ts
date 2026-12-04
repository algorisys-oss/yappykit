/**
 * Viewport units in pixels for one screen.
 *
 * On a phone the browser bars slide away as you scroll, so the viewport has
 * two heights. svh is the short one (bars showing), lvh the tall one (bars
 * hidden), dvh whichever is true right now, and plain vh is the tall one in
 * current browsers. On a desktop the two are the same and `bars` is 0.
 */
import type { Length } from './length';

export type ViewportUnit = 'px' | 'vw' | 'vh' | 'vmin' | 'vmax' | 'svh' | 'lvh' | 'dvh';

export const VIEWPORT_UNITS: readonly ViewportUnit[] = ['px', 'vw', 'vh', 'vmin', 'vmax', 'svh', 'lvh', 'dvh'];

export interface Screen {
  /** Viewport width in CSS px. */
  width: number;
  /** Viewport height in CSS px with the browser bars hidden. */
  height: number;
  /** How much of the height the browser bars take when they show. */
  bars: number;
}

export interface ViewportResult {
  /** The length in px; for dvh, with the bars showing. */
  px: number;
  /** The same with the bars hidden. Differs from px only for dvh. */
  pxHidden: number;
  vw: number;
  vh: number;
  vmin: number;
  vmax: number;
  svh: number;
  lvh: number;
  dvh: { shown: number; hidden: number };
}

export function viewportConvert(length: Length<ViewportUnit>, screen: Screen): ViewportResult {
  const { width, height, bars } = screen;
  if (!(width > 0 && height > 0 && bars >= 0)) throw new Error('The screen width and height must be more than zero.');
  if (bars >= height) throw new Error('The browser bars must be shorter than the screen.');
  const short = height - bars;
  // The px dimension each unit is a hundredth of. Multiplying before dividing
  // keeps 10vmax of 844 at 84.4 rather than 84.39999.
  const dim: Record<Exclude<ViewportUnit, 'px' | 'dvh'>, number> = {
    vw: width,
    vh: height,
    vmin: Math.min(width, height),
    vmax: Math.max(width, height),
    svh: short,
    lvh: height,
  };
  const v = length.value;
  const [px, pxHidden] =
    length.unit === 'px' ? [v, v] : length.unit === 'dvh' ? [(v * short) / 100, (v * height) / 100] : [(v * dim[length.unit]) / 100, (v * dim[length.unit]) / 100];
  const per = (d: number) => (px * 100) / d;
  return {
    px,
    pxHidden,
    vw: per(dim.vw),
    vh: per(dim.vh),
    vmin: per(dim.vmin),
    vmax: per(dim.vmax),
    svh: per(dim.svh),
    lvh: per(dim.lvh),
    dvh: { shown: per(dim.svh), hidden: per(dim.lvh) },
  };
}
