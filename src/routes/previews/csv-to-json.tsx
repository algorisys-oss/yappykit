import { C, MONO, VIEWBOX } from './kit';

/** A CSV row on the left becomes a typed JSON record on the right. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <rect x="8" y="16" width="78" height="72" rx="6" fill={C.paper} stroke={C.border} stroke-width="2" />
      <g font-family={MONO} font-size="8" font-weight="700">
        <text x="15" y="34" fill={C.muted}>id,name,ok</text>
        <text x="15" y="52" fill={C.fg}>1,Ann,true</text>
        <text x="15" y="70" fill={C.fg}>2,Bo,false</text>
      </g>
      <path d="M92 52 h14 m-5 -5 l5 5 l-5 5" fill="none" stroke={C.accent} stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
      <rect x="112" y="16" width="80" height="72" rx="6" fill={C.paper} stroke={C.accent} stroke-width="2" />
      <g font-family={MONO} font-size="8" font-weight="700">
        <text x="118" y="32" fill={C.muted}>{'{'}</text>
        <text x="124" y="46" fill={C.fg}>"id": <tspan fill={C.accent}>1</tspan>,</text>
        <text x="124" y="60" fill={C.fg}>"name": "Ann",</text>
        <text x="124" y="74" fill={C.fg}>"ok": <tspan fill={C.accent}>true</tspan></text>
        <text x="118" y="84" fill={C.muted}>{'}'}</text>
      </g>
    </svg>
  );
}
