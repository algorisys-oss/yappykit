import { C, MONO, VIEWBOX } from './kit';

/** A credit note pointing back at the invoice behind it, with the amount credited. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <rect x="24" y="14" width="76" height="80" rx="4" fill={C.paper} stroke={C.border} stroke-width="2" />
      <text x="32" y="28" font-size="7" font-weight="700" fill={C.muted}>
        INV-042
      </text>
      <path d="M32 38 H80 M32 46 H72 M32 54 H84 M32 62 H66" stroke={C.border} stroke-width="2" stroke-linecap="round" />
      <rect x="92" y="6" width="84" height="88" rx="4" fill={C.paper} stroke={C.accent} stroke-width="2" />
      <text x="100" y="21" font-size="8" font-weight="700" fill={C.fg}>
        CREDIT NOTE
      </text>
      <path d="M100 32 H140 M100 40 H130" stroke={C.muted} stroke-width="2" stroke-linecap="round" />
      <path d="M100 52 H168" stroke={C.fg} stroke-width="1" />
      <rect x="118" y="62" width="50" height="16" rx="3" fill={C.accentSoft} stroke={C.accent} stroke-width="1.5" />
      <text x="143" y="73" text-anchor="middle" font-family={MONO} font-size="8" font-weight="700" fill={C.fg}>
        58.79
      </text>
      <path d="M92 86 C76 96 60 92 54 80" fill="none" stroke={C.accent} stroke-width="2" stroke-linecap="round" />
      <path d="M50 86 L54 78 L60 85" fill="none" stroke={C.accent} stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
    </svg>
  );
}
