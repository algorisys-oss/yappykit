import { C, VIEWBOX } from './kit';

/** A row of swatches from pale to dark: the theme accent mixed toward white, then toward black. */
export function Preview() {
  const mixes = [90, 75, 55, 35, 15, 0, 15, 30, 45, 60, 72];
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      {mixes.map((pct, i) => (
        <rect
          x={12 + i * 16}
          y={i === 5 ? 22 : 30}
          width="15"
          height={i === 5 ? 60 : 44}
          rx="2"
          fill={i === 5 ? C.accent : `color-mix(in oklab, ${C.accent}, ${i < 5 ? 'white' : 'black'} ${pct}%)`}
        />
      ))}
    </svg>
  );
}
