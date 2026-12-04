/**
 * Repeating background patterns drawn with CSS gradients alone: no image file,
 * so they scale on any screen, recolour with a custom property and cost no
 * request.
 *
 * Each pattern is a tile. `size` is how often the tile repeats, in pixels;
 * `weight` is the thickness of a stripe or grid line, or the width of a dot,
 * and the patterns that are pure shapes (checks, zigzag, triangles, waves)
 * ignore it. Hard colour stops make the edges; a dot gets half a pixel of
 * fade so its rim is not jagged.
 */

export type PatternKind = 'stripes' | 'dots' | 'checks' | 'grid' | 'zigzag' | 'triangles' | 'waves';

export const PATTERNS: ReadonlyArray<{ value: PatternKind; label: string; weighted: boolean }> = [
  { value: 'stripes', label: 'Stripes', weighted: true },
  { value: 'dots', label: 'Dots', weighted: true },
  { value: 'checks', label: 'Checks', weighted: false },
  { value: 'grid', label: 'Grid', weighted: true },
  { value: 'zigzag', label: 'Zigzag', weighted: false },
  { value: 'triangles', label: 'Triangles', weighted: false },
  { value: 'waves', label: 'Waves', weighted: false },
];

export interface PatternSpec {
  kind: PatternKind;
  /** The colour of the shapes. */
  fg: string;
  /** The colour behind them. */
  bg: string;
  size: number;
  weight: number;
  /** Stripes only, in degrees. */
  angle: number;
}

interface Layers {
  images: string[];
  size?: string;
  positions?: string[];
}

const num = (n: number) => String(Math.round(n * 100) / 100);

function layers(p: PatternSpec): Layers {
  const s = Math.max(2, p.size);
  const w = Math.max(1, Math.min(p.weight, s - 1));
  const tile = `${num(s)}px ${num(s)}px`;
  const half = num(s / 2);
  const fg = p.fg;
  switch (p.kind) {
    case 'stripes':
      return { images: [`repeating-linear-gradient(${num(p.angle)}deg, ${fg} 0 ${num(w)}px, transparent ${num(w)}px ${num(s)}px)`] };
    case 'dots':
      return { images: [`radial-gradient(circle, ${fg} ${num(w / 2)}px, transparent ${num(w / 2 + 0.5)}px)`], size: tile };
    case 'checks':
      return { images: [`conic-gradient(${fg} 25%, transparent 0 50%, ${fg} 0 75%, transparent 0)`], size: tile };
    case 'grid':
      return {
        images: [`linear-gradient(${fg} ${num(w)}px, transparent ${num(w)}px)`, `linear-gradient(90deg, ${fg} ${num(w)}px, transparent ${num(w)}px)`],
        size: tile,
      };
    case 'zigzag':
      return {
        images: [135, 225, 315, 45].map((a) => `linear-gradient(${a}deg, ${fg} 25%, transparent 25%)`),
        size: tile,
        positions: [`-${half}px 0`, `-${half}px 0`, '0 0', '0 0'],
      };
    case 'triangles':
      return { images: [`linear-gradient(45deg, ${fg} 50%, transparent 50%)`], size: tile };
    case 'waves':
      // Two rows of arcs, the second shifted half a tile, so the arcs join into waves.
      return {
        images: ['100% 50%', '0% 50%'].map(
          (at) => `radial-gradient(circle at ${at}, transparent 20%, ${fg} 21% 34%, transparent 35%)`,
        ),
        size: `${num(s * 0.75)}px ${num(s)}px`,
        positions: ['0 0', `0 -${half}px`],
      };
  }
}

/** The declarations to paste. */
export function patternDeclarations(p: PatternSpec): string {
  const l = layers(p);
  const out = [`background-color: ${p.bg};`, `background-image: ${l.images.join(', ')};`];
  if (l.size) out.push(`background-size: ${l.size};`);
  if (l.positions) out.push(`background-position: ${l.positions.join(', ')};`);
  return out.join('\n');
}
