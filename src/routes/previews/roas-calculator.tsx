import { C, MONO, VIEWBOX } from './kit';

/** One bar of spend beside a taller bar of revenue, and the multiple between them. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <path d="M14 84 H96" stroke={C.border} stroke-width="2" stroke-linecap="round" />
      <rect x="24" y="72" width="22" height="12" rx="2" fill={C.paper} stroke={C.muted} stroke-width="1.5" />
      <rect x="62" y="24" width="22" height="60" rx="2" fill={C.accentSoft} stroke={C.accent} stroke-width="1.5" />
      <path d="M35 66 C40 40 52 28 58 26" stroke={C.accent} stroke-width="1.5" fill="none" stroke-dasharray="3 3" />
      <rect x="112" y="22" width="78" height="60" rx="6" fill={C.paper} stroke={C.border} stroke-width="2" />
      <text x="151" y="50" text-anchor="middle" font-family={MONO} font-size="18" font-weight="700" fill={C.accent}>
        4x
      </text>
      <text x="151" y="68" text-anchor="middle" font-size="8" font-weight="700" fill={C.muted}>
        ROAS
      </text>
    </svg>
  );
}
