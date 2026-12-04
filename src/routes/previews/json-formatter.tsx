import { C, MONO, VIEWBOX } from './kit';

/** One packed line of JSON in, indented JSON out, the long ID untouched. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <rect x="10" y="10" width="180" height="20" rx="5" fill={C.paper} stroke={C.border} stroke-width="2" />
      <text x="18" y="24" fill={C.muted} font-family={MONO} font-size="8" font-weight="700">
        {'{"id":12345678901234567890,"ok":true}'}
      </text>
      <path d="M100 34 v8" stroke={C.accent} stroke-width="2" stroke-linecap="round" />
      <rect x="10" y="46" width="180" height="50" rx="6" fill={C.paper} stroke={C.accent} stroke-width="2" />
      <g font-family={MONO} font-size="8" font-weight="700">
        <text x="18" y="60" fill={C.fg}>{'{'}</text>
        <text x="30" y="72" fill={C.muted}>"id":</text>
        <text x="58" y="72" fill={C.accent}>12345678901234567890,</text>
        <text x="30" y="84" fill={C.muted}>"ok":</text>
        <text x="58" y="84" fill={C.fg}>true</text>
        <text x="18" y="94" fill={C.fg}>{'}'}</text>
      </g>
    </svg>
  );
}
