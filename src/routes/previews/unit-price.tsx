import { C, MONO, VIEWBOX } from './kit';

/** A small pack and a big pack, each with its price per kilogram; the cheaper is picked out. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <rect x="28" y="40" width="40" height="40" rx="4" fill={C.paper} stroke={C.border} stroke-width="2" />
      <text x="48" y="64" text-anchor="middle" font-family={MONO} font-size="8" fill={C.muted}>500 g</text>
      <rect x="112" y="20" width="60" height="60" rx="4" fill={C.accentSoft} stroke={C.accent} stroke-width="2" />
      <text x="142" y="54" text-anchor="middle" font-family={MONO} font-size="9" font-weight="700" fill={C.accent}>1 kg</text>
      <path d="M14 84 H186" stroke={C.border} stroke-width="2" stroke-linecap="round" />
      <text x="48" y="98" text-anchor="middle" font-family={MONO} font-size="9" fill={C.muted}>7.00/kg</text>
      <text x="142" y="98" text-anchor="middle" font-family={MONO} font-size="9" font-weight="700" fill={C.accent}>6.00/kg</text>
    </svg>
  );
}
