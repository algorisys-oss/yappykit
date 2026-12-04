import { C, MONO, VIEWBOX } from './kit';

/** JSON records spread into a table, with a nested key as a dotted column. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <rect x="8" y="14" width="66" height="76" rx="6" fill={C.paper} stroke={C.border} stroke-width="2" />
      <g font-family={MONO} font-size="8" font-weight="700">
        <text x="14" y="32" fill={C.muted}>[{'{'}</text>
        <text x="18" y="46" fill={C.fg}>"id":1,</text>
        <text x="18" y="60" fill={C.fg}>"addr":</text>
        <text x="22" y="74" fill={C.accent}>{'{"city"}'}</text>
      </g>
      <path d="M80 52 h14 m-5 -4 l5 4 l-5 4" fill="none" stroke={C.accent} stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
      <rect x="100" y="14" width="92" height="76" rx="6" fill={C.paper} stroke={C.accent} stroke-width="2" />
      <path d="M100 34 h92 M100 54 h92 M100 72 h92 M124 14 v76" stroke={C.border} stroke-width="1.5" />
      <g font-family={MONO} font-size="8" font-weight="700">
        <text x="106" y="28" fill={C.muted}>id</text>
        <text x="130" y="28" fill={C.accent}>addr.city</text>
        <text x="108" y="47" fill={C.fg}>1</text>
        <text x="130" y="47" fill={C.fg}>Pune</text>
        <text x="108" y="66" fill={C.fg}>2</text>
        <text x="130" y="66" fill={C.fg}>Oslo</text>
      </g>
    </svg>
  );
}
