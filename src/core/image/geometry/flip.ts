import type { CanvasPlan } from './plan';

/**
 * A mirror is a scale of -1 on one axis, moved back by the full width (or
 * height) so the picture lands on the canvas again. The size never changes.
 */
export type FlipAxis = 'horizontal' | 'vertical';

export function flipPlan(width: number, height: number, axis: FlipAxis): CanvasPlan {
  return {
    width,
    height,
    layers: [
      {
        image: 0,
        dest: { x: 0, y: 0, w: width, h: height },
        matrix: axis === 'horizontal' ? [-1, 0, 0, 1, width, 0] : [1, 0, 0, -1, 0, height],
      },
    ],
  };
}
