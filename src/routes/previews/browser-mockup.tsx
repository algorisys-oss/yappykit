import { C, MONO, VIEWBOX } from './kit';

/** A screenshot set in a browser window: a bar with an address field above the page. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <rect x="30" y="10" width="140" height="86" rx="6" fill={C.paper} stroke={C.border} stroke-width="2" />
      <path d="M30 32 H170" stroke={C.border} stroke-width="2" />
      <path d="M42 17 L38 21 L42 25 M50 17 L54 21 L50 25" fill="none" stroke={C.muted} stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" />
      <rect x="62" y="15" width="100" height="12" rx="6" fill={C.accentSoft} />
      <text x="70" y="24" font-family={MONO} font-size="7" fill={C.muted}>example.com</text>
      <rect x="40" y="42" width="56" height="8" rx="2" fill={C.accent} />
      <rect x="40" y="56" width="120" height="5" rx="2" fill={C.border} />
      <rect x="40" y="66" width="104" height="5" rx="2" fill={C.border} />
      <rect x="40" y="76" width="112" height="5" rx="2" fill={C.border} />
    </svg>
  );
}
