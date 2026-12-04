import { C, MONO, VIEWBOX } from './kit';

/** A plain link with its campaign tags appended underneath. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <rect x="10" y="16" width="180" height="22" rx="6" fill={C.paper} stroke={C.border} stroke-width="2" />
      <text x="20" y="31" font-family={MONO} font-size="10" font-weight="700" fill={C.fg}>
        example.com/shoes
      </text>
      <path d="M100 42 v8 m-3.5 -3.5 l3.5 3.5 l3.5 -3.5" stroke={C.accent} stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round" />
      <rect x="10" y="54" width="180" height="36" rx="6" fill={C.paper} stroke={C.accent} stroke-width="2" />
      <g font-family={MONO} font-size="9" font-weight="700">
        <text x="20" y="69" fill={C.accent}>?utm_source=news</text>
        <text x="20" y="83" fill={C.accent}>&amp;utm_medium=email</text>
      </g>
    </svg>
  );
}
