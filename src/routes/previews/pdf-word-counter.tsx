import { C, VIEWBOX, MONO } from './kit';

/** Lines of text on a page, and the word count read from them. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <rect x="18" y="12" width="60" height="80" rx="3" fill={C.paper} stroke={C.fg} stroke-width="2" />
      <rect x="28" y="24" width="40" height="4" rx="2" fill={C.muted} />
      <rect x="28" y="34" width="34" height="4" rx="2" fill={C.muted} />
      <rect x="28" y="44" width="40" height="4" rx="2" fill={C.muted} />
      <rect x="28" y="54" width="26" height="4" rx="2" fill={C.muted} />
      <rect x="28" y="64" width="36" height="4" rx="2" fill={C.muted} />
      <text x="100" y="58" font-family={MONO} font-size="28" font-weight="700" fill={C.accent}>1,284</text>
      <text x="100" y="76" font-family={MONO} font-size="11" fill={C.muted}>words</text>
    </svg>
  );
}
