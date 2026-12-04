import { C, MONO, VIEWBOX } from './kit';

/** Money in, more money out, and the percent between them. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <path d="M14 88 H110" stroke={C.border} stroke-width="2" stroke-linecap="round" />
      <rect x="24" y="56" width="26" height="30" rx="3" fill={C.accentSoft} stroke={C.accent} stroke-width="1.5" />
      <rect x="72" y="26" width="26" height="60" rx="3" fill={C.accent} />
      <path d="M50 52 Q62 30 70 30" fill="none" stroke={C.muted} stroke-width="2" stroke-dasharray="3 3" />
      <rect x="122" y="32" width="68" height="40" rx="6" fill={C.paper} stroke={C.border} stroke-width="2" />
      <text x="156" y="57" fill={C.accent} font-size="13" font-weight="700" font-family={MONO} text-anchor="middle">
        +50%
      </text>
    </svg>
  );
}
