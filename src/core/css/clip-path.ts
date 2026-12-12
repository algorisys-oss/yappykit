/** clip-path polygons, with points in percent of the element's box. */
export interface Point {
  x: number;
  y: number;
}

const r1 = (n: number) => `${Math.round(n * 10) / 10}%`;

export function polygonCss(points: readonly Point[]): string {
  return `polygon(${points.map((p) => `${r1(p.x)} ${r1(p.y)}`).join(', ')})`;
}

const onCircle = (angle: number, radius: number): Point => ({ x: 50 + radius * Math.cos(angle), y: 50 + radius * Math.sin(angle) });

/** n corners on the box's inscribed circle, the first at the top. */
export function regularPolygon(n: number): Point[] {
  return Array.from({ length: n }, (_, i) => onCircle(-Math.PI / 2 + (i * 2 * Math.PI) / n, 50));
}

/** n points, alternating the outer circle and an inner one at `inner` of its radius. */
export function starPolygon(n: number, inner: number): Point[] {
  return Array.from({ length: n * 2 }, (_, i) => onCircle(-Math.PI / 2 + (i * Math.PI) / n, i % 2 === 0 ? 50 : 50 * inner));
}

const P = (...xy: number[]): Point[] => Array.from({ length: xy.length / 2 }, (_, i) => ({ x: xy[i * 2]!, y: xy[i * 2 + 1]! }));

export const CLIP_SHAPES: ReadonlyArray<{ name: string; points: Point[] }> = [
  { name: 'Triangle', points: P(50, 0, 100, 100, 0, 100) },
  { name: 'Trapezoid', points: P(20, 0, 80, 0, 100, 100, 0, 100) },
  { name: 'Parallelogram', points: P(25, 0, 100, 0, 75, 100, 0, 100) },
  { name: 'Rhombus', points: P(50, 0, 100, 50, 50, 100, 0, 50) },
  { name: 'Pentagon', points: regularPolygon(5) },
  { name: 'Hexagon', points: P(25, 0, 75, 0, 100, 50, 75, 100, 25, 100, 0, 50) },
  { name: 'Octagon', points: P(30, 0, 70, 0, 100, 30, 100, 70, 70, 100, 30, 100, 0, 70, 0, 30) },
  { name: 'Star', points: starPolygon(5, 0.4) },
  { name: 'Arrow', points: P(0, 20, 60, 20, 60, 0, 100, 50, 60, 100, 60, 80, 0, 80) },
  { name: 'Chevron', points: P(75, 0, 100, 50, 75, 100, 0, 100, 25, 50, 0, 0) },
  { name: 'Speech bubble', points: P(0, 0, 100, 0, 100, 75, 75, 75, 75, 100, 50, 75, 0, 75) },
  { name: 'Cross', points: P(35, 0, 65, 0, 65, 35, 100, 35, 100, 65, 65, 65, 65, 100, 35, 100, 35, 65, 0, 65, 0, 35, 35, 35) },
];
