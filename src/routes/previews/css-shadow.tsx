import { C, VIEWBOX } from './kit';

/** A card lifted off the page by stacked shadow layers, each wider and fainter than the last. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <rect x="64" y="34" width="84" height="56" rx="10" fill={C.muted} opacity="0.12" />
      <rect x="60" y="28" width="80" height="54" rx="10" fill={C.muted} opacity="0.18" />
      <rect x="57" y="23" width="78" height="52" rx="10" fill={C.muted} opacity="0.25" />
      <rect x="54" y="18" width="78" height="52" rx="10" fill={C.paper} stroke={C.border} stroke-width="1.5" />
      <rect x="66" y="32" width="36" height="6" rx="3" fill={C.accent} />
      <rect x="66" y="44" width="54" height="4" rx="2" fill={C.border} />
      <rect x="66" y="53" width="44" height="4" rx="2" fill={C.border} />
    </svg>
  );
}
