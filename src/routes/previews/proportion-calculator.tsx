import { C, MONO, VIEWBOX } from './kit';

/** 3/4 = 6/x, with the cross-multiplication drawn and x found. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <path d="M58 40 L104 68 M58 68 L104 40" stroke={C.accentSoft} stroke-width="6" stroke-linecap="round" />
      <g font-family={MONO} font-size="20" font-weight="700" text-anchor="middle">
        <text x="50" y="44" fill={C.fg}>3</text>
        <text x="50" y="78" fill={C.fg}>4</text>
        <text x="81" y="61" fill={C.muted}>=</text>
        <text x="112" y="44" fill={C.fg}>6</text>
        <text x="112" y="78" fill={C.accent}>x</text>
      </g>
      <path d="M40 52 H60 M102 52 H122" stroke={C.fg} stroke-width="2.5" stroke-linecap="round" />
      <rect x="138" y="38" width="52" height="28" rx="6" fill={C.paper} stroke={C.accent} stroke-width="2" />
      <text x="164" y="57" text-anchor="middle" font-family={MONO} font-size="13" font-weight="700" fill={C.accent}>
        x = 8
      </text>
    </svg>
  );
}
