import { C, VIEWBOX } from './kit';

/** A photo with a caption band under it, wrapped to two lines. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <rect x="50" y="6" width="100" height="92" rx="3" fill={C.paper} stroke={C.border} stroke-width="2" />
      <rect x="51" y="7" width="98" height="62" fill={C.accentSoft} />
      <path d="M51 69 L82 40 L104 60 L118 50 L149 69 Z" fill={C.paper} stroke={C.accent} stroke-width="1.5" stroke-linejoin="round" />
      <rect x="62" y="76" width="76" height="5" rx="2" fill={C.fg} />
      <rect x="74" y="86" width="52" height="5" rx="2" fill={C.fg} />
    </svg>
  );
}
