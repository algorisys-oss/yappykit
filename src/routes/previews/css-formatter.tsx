import { C, MONO, VIEWBOX } from './kit';

/** One crammed line of CSS becoming an indented rule. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <rect x="10" y="12" width="180" height="16" rx="3" fill={C.paper} stroke={C.border} />
      <text x="16" y="24" font-family={MONO} font-size="9" fill={C.muted}>
        .a{'{'}color:red;margin:0{'}'}
      </text>
      <path d="M100 32 v10 m-5 -5 l5 5 l5 -5" fill="none" stroke={C.accent} stroke-width="2" stroke-linecap="round" />
      <rect x="10" y="48" width="180" height="48" rx="3" fill={C.paper} stroke={C.border} />
      <text font-family={MONO} font-size="9" fill={C.fg}>
        <tspan x="16" y="60">.a {'{'}</tspan>
        <tspan x="28" y="72" fill={C.accent}>color: red;</tspan>
        <tspan x="28" y="84" fill={C.accent}>margin: 0;</tspan>
      </text>
      <text x="16" y="94" font-family={MONO} font-size="9" fill={C.fg}>
        {'}'}
      </text>
    </svg>
  );
}
