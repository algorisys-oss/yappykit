import { C, MONO, VIEWBOX } from './kit';

/** One half plus one third, as stacked fractions, equals five sixths. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <g font-family={MONO} font-size="20" font-weight="700" text-anchor="middle">
        <text x="34" y="44" fill={C.fg}>1</text>
        <text x="34" y="76" fill={C.fg}>2</text>
        <text x="66" y="61" fill={C.muted}>+</text>
        <text x="98" y="44" fill={C.fg}>1</text>
        <text x="98" y="76" fill={C.fg}>3</text>
        <text x="130" y="61" fill={C.muted}>=</text>
        <text x="166" y="44" fill={C.accent}>5</text>
        <text x="166" y="76" fill={C.accent}>6</text>
      </g>
      <path d="M24 52 H44 M88 52 H108" stroke={C.fg} stroke-width="2.5" stroke-linecap="round" />
      <rect x="146" y="22" width="40" height="62" rx="6" fill="none" stroke={C.accent} stroke-width="2" />
      <path d="M156 52 H176" stroke={C.accent} stroke-width="2.5" stroke-linecap="round" />
    </svg>
  );
}
