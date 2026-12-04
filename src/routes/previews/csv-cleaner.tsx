import { C, MONO, VIEWBOX } from './kit';

/** A messy header and cell, tidied. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <rect x="10" y="12" width="180" height="34" rx="6" fill={C.paper} stroke={C.border} stroke-width="2" />
      <g font-family={MONO} font-size="8.5" font-weight="700">
        <text x="20" y="27" fill={C.muted}>"E-mail Address "</text>
        <text x="20" y="40" fill={C.muted}>"  Ravi   Kumar "</text>
      </g>
      <path d="M100 50v8" stroke={C.accent} stroke-width="2" stroke-linecap="round" />
      <rect x="10" y="60" width="180" height="34" rx="6" fill={C.paper} stroke={C.accent} stroke-width="2" />
      <g font-family={MONO} font-size="8.5" font-weight="700">
        <text x="20" y="75" fill={C.accent}>email_address</text>
        <text x="20" y="88" fill={C.fg}>Ravi Kumar</text>
      </g>
    </svg>
  );
}
