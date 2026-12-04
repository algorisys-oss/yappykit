import { C, MONO, VIEWBOX } from './kit';

/** A JSON sample turned into the types its schema describes. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <rect x="8" y="14" width="74" height="76" rx="6" fill={C.paper} stroke={C.border} stroke-width="2" />
      <g font-family={MONO} font-size="8" font-weight="700">
        <text x="14" y="32" fill={C.fg}>"id": 7</text>
        <text x="14" y="50" fill={C.fg}>"at":</text>
        <text x="20" y="62" fill={C.muted}>"2026-..."</text>
        <text x="14" y="80" fill={C.fg}>"tags": []</text>
      </g>
      <path d="M88 52 h16 m-5 -4 l5 4 l-5 4" fill="none" stroke={C.accent} stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
      <rect x="110" y="14" width="82" height="76" rx="6" fill={C.paper} stroke={C.accent} stroke-width="2" />
      <g font-family={MONO} font-size="8" font-weight="700">
        <text x="116" y="32" fill={C.accent}>integer</text>
        <text x="116" y="50" fill={C.accent}>string</text>
        <text x="122" y="62" fill={C.muted}>date-time</text>
        <text x="116" y="80" fill={C.accent}>array</text>
      </g>
    </svg>
  );
}
