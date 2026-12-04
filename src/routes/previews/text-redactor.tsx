import { C, VIEWBOX } from './kit';

/** Lines of text with the personal parts blacked out. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <rect x="24" y="12" width="152" height="80" rx="5" fill={C.paper} stroke={C.border} stroke-width="2" />
      <rect x="36" y="24" width="34" height="6" rx="2" fill={C.muted} />
      <rect x="74" y="22" width="56" height="10" rx="1" fill={C.fg} />
      <rect x="134" y="24" width="30" height="6" rx="2" fill={C.muted} />
      <rect x="36" y="42" width="54" height="6" rx="2" fill={C.muted} />
      <rect x="94" y="40" width="70" height="10" rx="1" fill={C.fg} />
      <rect x="36" y="58" width="22" height="10" rx="1" fill={C.fg} />
      <rect x="62" y="60" width="64" height="6" rx="2" fill={C.muted} />
      <rect x="36" y="76" width="44" height="6" rx="2" fill={C.muted} />
      <rect x="84" y="74" width="40" height="10" rx="1" fill={C.accent} />
    </svg>
  );
}
