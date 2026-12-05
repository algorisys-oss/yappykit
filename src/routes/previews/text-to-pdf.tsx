import { C, VIEWBOX, MONO } from './kit';

/** A plain text file on the left becomes a laid-out page on the right. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <rect x="22" y="18" width="60" height="70" rx="4" fill={C.paper} stroke={C.muted} stroke-width="1.5" stroke-dasharray="4 3" />
      <text x="30" y="34" font-family={MONO} font-size="9" fill={C.muted}>.txt</text>
      <rect x="30" y="42" width="40" height="3" rx="1.5" fill={C.muted} />
      <rect x="30" y="50" width="32" height="3" rx="1.5" fill={C.muted} />
      <rect x="30" y="58" width="44" height="3" rx="1.5" fill={C.muted} />
      <rect x="30" y="66" width="24" height="3" rx="1.5" fill={C.muted} />
      <path d="M90 53 H108" stroke={C.accent} stroke-width="3" stroke-linecap="round" />
      <path d="M103 47 L110 53 L103 59" fill="none" stroke={C.accent} stroke-width="3" stroke-linecap="round" stroke-linejoin="round" />
      <rect x="118" y="10" width="62" height="86" rx="3" fill={C.paper} stroke={C.fg} stroke-width="2" />
      <rect x="128" y="22" width="42" height="3" rx="1.5" fill={C.fg} />
      <rect x="128" y="30" width="40" height="3" rx="1.5" fill={C.fg} />
      <rect x="128" y="38" width="42" height="3" rx="1.5" fill={C.fg} />
      <rect x="128" y="46" width="30" height="3" rx="1.5" fill={C.fg} />
      <rect x="128" y="58" width="42" height="3" rx="1.5" fill={C.fg} />
      <rect x="128" y="66" width="36" height="3" rx="1.5" fill={C.fg} />
      <text x="149" y="90" text-anchor="middle" font-family={MONO} font-size="8" font-weight="700" fill={C.accent}>PDF</text>
    </svg>
  );
}
