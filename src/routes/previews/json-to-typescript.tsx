import { C, MONO, VIEWBOX } from './kit';

/** A TypeScript interface written from a JSON object, with one optional key. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <rect x="12" y="12" width="176" height="80" rx="6" fill={C.paper} stroke={C.accent} stroke-width="2" />
      <g font-family={MONO} font-size="9" font-weight="700">
        <text x="22" y="30" fill={C.accent}>interface</text>
        <text x="80" y="30" fill={C.fg}>User {'{'}</text>
        <text x="32" y="46" fill={C.fg}>id:</text>
        <text x="56" y="46" fill={C.accent}>number</text>
        <text x="32" y="60" fill={C.fg}>name:</text>
        <text x="68" y="60" fill={C.accent}>string</text>
        <text x="32" y="74" fill={C.fg}>email</text>
        <text x="62" y="74" fill={C.accent}>?</text>
        <text x="68" y="74" fill={C.fg}>:</text>
        <text x="80" y="74" fill={C.accent}>string</text>
        <text x="22" y="87" fill={C.fg}>{'}'}</text>
      </g>
    </svg>
  );
}
