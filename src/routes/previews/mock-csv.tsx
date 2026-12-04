import { C, MONO, VIEWBOX } from './kit';

/** A short schema on the left, the CSV rows it makes on the right. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <rect x="8" y="14" width="74" height="76" rx="6" fill={C.paper} stroke={C.border} stroke-width="2" />
      <g font-family={MONO} font-size="7.5" font-weight="700">
        <text x="14" y="32" fill={C.fg}>id: <tspan fill={C.accent}>id</tspan></text>
        <text x="14" y="50" fill={C.fg}>name: <tspan fill={C.accent}>name</tspan></text>
        <text x="14" y="68" fill={C.fg}>age: <tspan fill={C.accent}>int</tspan></text>
      </g>
      <path d="M86 52 h10 m-4 -4 l4 4 l-4 4" fill="none" stroke={C.accent} stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
      <rect x="100" y="14" width="92" height="76" rx="6" fill={C.paper} stroke={C.accent} stroke-width="2" />
      <g font-family={MONO} font-size="7.5" font-weight="700">
        <text x="106" y="30" fill={C.muted}>id,name,age</text>
        <text x="106" y="46" fill={C.fg}>1,Ada Ito,34</text>
        <text x="106" y="62" fill={C.fg}>2,Kai Kim,58</text>
        <text x="106" y="78" fill={C.fg}>3,Uma Silva,21</text>
      </g>
    </svg>
  );
}
