import { C, MONO, VIEWBOX } from './kit';

/** A timeline with now marked, and a past point labelled by its distance. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <path d="M16 66 H184" stroke={C.border} stroke-width="3" stroke-linecap="round" />
      {[40, 70, 100, 130].map((x) => (
        <path d={`M${x} 61 V71`} stroke={C.border} stroke-width="2" />
      ))}
      <circle cx="160" cy="66" r="7" fill={C.accent} />
      <text x="160" y="90" text-anchor="middle" font-family={MONO} font-size="9" font-weight="700" fill={C.muted}>
        now
      </text>
      <circle cx="40" cy="66" r="6" fill={C.paper} stroke={C.accent} stroke-width="2.5" />
      <path d="M46 52 Q100 30 154 52" fill="none" stroke={C.accent} stroke-width="1.5" stroke-dasharray="3 3" />
      <rect x="54" y="14" width="92" height="22" rx="11" fill={C.accentSoft} stroke={C.accent} stroke-width="1.5" />
      <text x="100" y="29" text-anchor="middle" font-family={MONO} font-size="10" font-weight="700" fill={C.fg}>
        3 days ago
      </text>
    </svg>
  );
}
