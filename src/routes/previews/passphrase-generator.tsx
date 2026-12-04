import { C, MONO, VIEWBOX } from './kit';

/** Random words joined into one passphrase. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <g font-family={MONO} font-size="9" font-weight="700" text-anchor="middle">
        <rect x="10" y="12" width="56" height="22" rx="5" fill={C.paper} stroke={C.border} stroke-width="2" />
        <text x="38" y="27" fill={C.fg}>maple</text>
        <rect x="72" y="12" width="56" height="22" rx="5" fill={C.paper} stroke={C.border} stroke-width="2" />
        <text x="100" y="27" fill={C.fg}>orbit</text>
        <rect x="134" y="12" width="56" height="22" rx="5" fill={C.paper} stroke={C.border} stroke-width="2" />
        <text x="162" y="27" fill={C.fg}>ember</text>
      </g>
      <path d="M100 40 v10" stroke={C.accent} stroke-width="2" stroke-linecap="round" />
      <rect x="10" y="56" width="180" height="28" rx="6" fill={C.paper} stroke={C.accent} stroke-width="2" />
      <text x="100" y="74" text-anchor="middle" font-family={MONO} font-size="10" font-weight="700" fill={C.fg}>
        maple-orbit-ember-…
      </text>
    </svg>
  );
}
