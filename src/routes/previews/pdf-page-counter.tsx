import { C, VIEWBOX, MONO } from './kit';

/** A stack of documents and the total they add up to. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <rect x="34" y="14" width="44" height="58" rx="3" fill={C.paper} stroke={C.muted} stroke-width="2" />
      <rect x="26" y="22" width="44" height="58" rx="3" fill={C.paper} stroke={C.muted} stroke-width="2" />
      <rect x="18" y="30" width="44" height="58" rx="3" fill={C.paper} stroke={C.fg} stroke-width="2" />
      <rect x="26" y="42" width="28" height="4" rx="2" fill={C.muted} />
      <rect x="26" y="52" width="22" height="4" rx="2" fill={C.muted} />
      <rect x="26" y="62" width="26" height="4" rx="2" fill={C.muted} />
      <text x="100" y="40" font-family={MONO} font-size="11" fill={C.muted}>12 + 4 + 31</text>
      <path d="M100 50h84" stroke={C.border} stroke-width="2" />
      <text x="100" y="80" font-family={MONO} font-size="26" font-weight="700" fill={C.accent}>47</text>
    </svg>
  );
}
