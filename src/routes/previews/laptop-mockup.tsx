import { C, VIEWBOX } from './kit';

/** A screenshot on a laptop made of plain shapes: a bezel, a screen, a wider base. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <rect x="44" y="10" width="112" height="74" rx="6" fill={C.fg} />
      <rect x="51" y="17" width="98" height="62" fill={C.paper} />
      <path d="M58 70 L84 40 L102 58 L114 48 L142 70 Z" fill={C.accentSoft} stroke={C.accent} stroke-width="1.5" stroke-linejoin="round" />
      <path d="M32 84 H168 V88 Q168 92 162 92 H38 Q32 92 32 88 Z" fill={C.muted} />
      <rect x="88" y="84" width="24" height="3" rx="1.5" fill={C.border} />
    </svg>
  );
}
