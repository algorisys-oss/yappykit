import { C, MONO, VIEWBOX } from './kit';

/** A receipt with the bill, the tip line picked out, and the total. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <path d="M50 8 H150 V92 L140 86 L130 92 L120 86 L110 92 L100 86 L90 92 L80 86 L70 92 L60 86 L50 92 Z" fill={C.paper} stroke={C.border} stroke-width="2" stroke-linejoin="round" />
      <text x="60" y="28" font-family={MONO} font-size="8" fill={C.muted}>BILL</text>
      <text x="140" y="28" text-anchor="end" font-family={MONO} font-size="8" fill={C.fg}>84.00</text>
      <rect x="56" y="36" width="88" height="14" rx="3" fill={C.accentSoft} />
      <text x="60" y="46" font-family={MONO} font-size="8" font-weight="700" fill={C.accent}>TIP 15%</text>
      <text x="140" y="46" text-anchor="end" font-family={MONO} font-size="8" font-weight="700" fill={C.accent}>12.60</text>
      <path d="M58 58 H142" stroke={C.border} stroke-width="1.5" stroke-dasharray="3 2" />
      <text x="60" y="72" font-family={MONO} font-size="9" font-weight="700" fill={C.fg}>TOTAL</text>
      <text x="140" y="72" text-anchor="end" font-family={MONO} font-size="9" font-weight="700" fill={C.fg}>96.60</text>
    </svg>
  );
}
