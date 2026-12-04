import { C, VIEWBOX } from './kit';

/** A modern photo, and the same photo as an old print with a white border. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <rect x="14" y="20" width="76" height="62" rx="4" fill={C.paper} stroke={C.border} stroke-width="2" />
      <circle cx="38" cy="40" r="8" fill={C.accent} />
      <path d="M16 80 L44 54 L62 68 L88 50 V80 Z" fill={C.accentSoft} stroke={C.accent} stroke-width="1.5" />
      <path d="M96 51 H108 M103 46 L108 51 L103 56" fill="none" stroke={C.muted} stroke-width="2" stroke-linecap="round" />
      <g transform="rotate(-4 152 51)">
        <rect x="114" y="14" width="76" height="74" rx="2" fill={C.paper} stroke={C.fg} stroke-width="2" />
        <rect x="120" y="20" width="64" height="54" fill={C.accentSoft} opacity="0.5" />
        <circle cx="140" cy="38" r="7" fill={C.muted} />
        <path d="M120 74 L144 52 L160 64 L184 46 V74 Z" fill={C.muted} opacity="0.7" />
      </g>
    </svg>
  );
}
