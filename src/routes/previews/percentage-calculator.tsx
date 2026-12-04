import { C, MONO, VIEWBOX } from './kit';

/** A bar of 80 with 15% of it filled, and the 12 that share comes to. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <rect x="14" y="30" width="172" height="24" rx="5" fill={C.paper} stroke={C.border} stroke-width="2" />
      <rect x="14" y="30" width="26" height="24" rx="5" fill={C.accent} />
      <path d="M40 58 v8" stroke={C.accent} stroke-width="1.5" stroke-linecap="round" />
      <text x="27" y="80" text-anchor="middle" font-family={MONO} font-size="11" font-weight="700" fill={C.accent}>
        12
      </text>
      <text x="113" y="46" text-anchor="middle" font-family={MONO} font-size="10" font-weight="700" fill={C.muted}>
        15% OF 80
      </text>
    </svg>
  );
}
