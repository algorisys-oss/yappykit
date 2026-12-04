import { C, MONO, VIEWBOX } from './kit';

/** Plain text, a password, and the sealed ykenc1 line it becomes. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <rect x="10" y="12" width="76" height="34" rx="6" fill={C.paper} stroke={C.border} stroke-width="2" />
      <g stroke={C.muted} stroke-width="3" stroke-linecap="round">
        <path d="M20 24 h56" />
        <path d="M20 34 h40" />
      </g>
      <rect x="114" y="22" width="22" height="18" rx="3" fill={C.accent} />
      <path d="M118 22 v-5 a7 7 0 0 1 14 0 v5" fill="none" stroke={C.accent} stroke-width="3" />
      <path d="M92 31 h14" stroke={C.accent} stroke-width="2" stroke-linecap="round" />
      <path d="M102 27 l4 4 -4 4" fill="none" stroke={C.accent} stroke-width="2" stroke-linecap="round" />
      <rect x="10" y="60" width="180" height="28" rx="6" fill={C.paper} stroke={C.accent} stroke-width="2" />
      <text x="20" y="78" font-family={MONO} font-size="8.5" font-weight="700" fill={C.fg}>
        ykenc1.600000.kQ3x…
      </text>
    </svg>
  );
}
