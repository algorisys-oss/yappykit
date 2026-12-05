import { C, VIEWBOX } from './kit';

/** A product on a flat background, and the same product on a clear checkerboard. */
export function Preview() {
  const checks = [];
  for (let y = 0; y < 6; y++) for (let x = 0; x < 6; x++) if ((x + y) % 2 === 0) checks.push(<rect x={116 + x * 12} y={16 + y * 12} width="12" height="12" fill={C.border} />);
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <rect x="12" y="16" width="72" height="72" rx="4" fill={C.accentSoft} stroke={C.border} stroke-width="2" />
      <rect x="34" y="34" width="28" height="44" rx="6" fill={C.paper} stroke={C.accent} stroke-width="2" />
      <rect x="42" y="26" width="12" height="10" rx="2" fill={C.accent} />
      <path d="M92 52 H108" stroke={C.muted} stroke-width="2" />
      <path d="M102 46 L108 52 L102 58" fill="none" stroke={C.muted} stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
      <rect x="116" y="16" width="72" height="72" rx="4" fill={C.paper} />
      {checks}
      <rect x="116" y="16" width="72" height="72" rx="4" fill="none" stroke={C.border} stroke-width="2" />
      <rect x="138" y="34" width="28" height="44" rx="6" fill={C.paper} stroke={C.accent} stroke-width="2" />
      <rect x="146" y="26" width="12" height="10" rx="2" fill={C.accent} />
    </svg>
  );
}
