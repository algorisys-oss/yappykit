/**
 * A CSS triangle, two ways: the classic zero-size box with three borders, and
 * a clip-path polygon. Borders work everywhere and size from the borders;
 * clip-path is a real box, so it can take a gradient, a shadow filter or a
 * transition, which a border triangle cannot.
 */
export const TRIANGLE_DIRECTIONS = ['up', 'down', 'left', 'right', 'top-left', 'top-right', 'bottom-left', 'bottom-right'] as const;
export type TriangleDirection = (typeof TRIANGLE_DIRECTIONS)[number];
export type TriangleMethod = 'border' | 'clip-path';

export interface TriangleSpec {
  direction: TriangleDirection;
  width: number;
  height: number;
  color: string;
}

const CLIP: Record<TriangleDirection, string> = {
  up: '50% 0, 100% 100%, 0 100%',
  down: '0 0, 100% 0, 50% 100%',
  left: '100% 0, 100% 100%, 0 50%',
  right: '0 0, 100% 50%, 0 100%',
  'top-left': '0 0, 100% 0, 0 100%',
  'top-right': '0 0, 100% 0, 100% 100%',
  'bottom-left': '0 0, 0 100%, 100% 100%',
  'bottom-right': '100% 0, 100% 100%, 0 100%',
};

const half = (n: number) => Math.round((n / 2) * 10) / 10;

function borders({ direction: d, width: w, height: h, color: c }: TriangleSpec): string[] {
  const t = (n: number) => `${n}px solid transparent`;
  const s = (n: number) => `${n}px solid ${c}`;
  switch (d) {
    case 'up':
      return [`border-left: ${t(half(w))}`, `border-right: ${t(half(w))}`, `border-bottom: ${s(h)}`];
    case 'down':
      return [`border-left: ${t(half(w))}`, `border-right: ${t(half(w))}`, `border-top: ${s(h)}`];
    case 'left':
      return [`border-top: ${t(half(h))}`, `border-bottom: ${t(half(h))}`, `border-right: ${s(w)}`];
    case 'right':
      return [`border-top: ${t(half(h))}`, `border-bottom: ${t(half(h))}`, `border-left: ${s(w)}`];
    case 'top-left':
      return [`border-top: ${s(h)}`, `border-right: ${t(w)}`];
    case 'top-right':
      return [`border-top: ${s(h)}`, `border-left: ${t(w)}`];
    case 'bottom-left':
      return [`border-bottom: ${s(h)}`, `border-right: ${t(w)}`];
    case 'bottom-right':
      return [`border-bottom: ${s(h)}`, `border-left: ${t(w)}`];
  }
}

export function triangleDeclarations(spec: TriangleSpec, method: TriangleMethod): string[] {
  return method === 'border'
    ? ['width: 0', 'height: 0', ...borders(spec)]
    : [`width: ${spec.width}px`, `height: ${spec.height}px`, `background: ${spec.color}`, `clip-path: polygon(${CLIP[spec.direction]})`];
}

export function triangleCss(spec: TriangleSpec, method: TriangleMethod, selector = '.triangle'): string {
  return `${selector} {\n${triangleDeclarations(spec, method).map((d) => `  ${d};`).join('\n')}\n}`;
}
