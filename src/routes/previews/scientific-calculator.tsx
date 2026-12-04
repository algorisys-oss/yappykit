import { C, MONO, VIEWBOX } from './kit';

const KEYS = ['sin', 'cos', '√', 'xʸ', '7', '8', '9', '÷'];

/** A calculator screen over two rows of keys. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <rect x="40" y="8" width="120" height="30" rx="4" fill={C.paper} stroke={C.accent} stroke-width="2" />
      <text x="152" y="28" text-anchor="end" font-family={MONO} font-size="13" font-weight="700" fill={C.fg}>
        1.41421356
      </text>
      {KEYS.map((k, i) => (
        <g>
          <rect x={40 + (i % 4) * 31} y={46 + Math.floor(i / 4) * 26} width="27" height="21" rx="3" fill={i % 4 === 3 ? C.accentSoft : C.paper} stroke={C.border} stroke-width="1.5" />
          <text x={53.5 + (i % 4) * 31} y={60 + Math.floor(i / 4) * 26} text-anchor="middle" font-family={MONO} font-size="9" font-weight="700" fill={C.fg}>
            {k}
          </text>
        </g>
      ))}
    </svg>
  );
}
