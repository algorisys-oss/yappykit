import { C, VIEWBOX } from './kit';

/** Letterforms, one carried inside the file and one missing from it. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <rect x="16" y="16" width="76" height="72" rx="4" fill={C.accentSoft} stroke={C.fg} stroke-width="2" />
      <text x="54" y="66" text-anchor="middle" font-family="Georgia, serif" font-size="44" fill={C.fg}>Aa</text>
      <rect x="108" y="16" width="76" height="72" rx="4" fill={C.paper} stroke={C.muted} stroke-width="2" stroke-dasharray="5 3" />
      <text x="146" y="66" text-anchor="middle" font-family="Helvetica, Arial, sans-serif" font-size="44" fill={C.muted}>Aa</text>
      <circle cx="84" cy="20" r="9" fill={C.accent} />
      <path d="M80 20l3 3 5-6" fill="none" stroke={C.paper} stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
    </svg>
  );
}
