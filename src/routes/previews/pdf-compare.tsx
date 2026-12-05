import { C, VIEWBOX } from './kit';

/** Two pages side by side, the changed line marked on each. */
export function Preview() {
  const page = (x: number, mark: string) => (
    <g transform={`translate(${x} 10)`}>
      <rect width="62" height="84" rx="4" fill={C.paper} stroke={C.border} stroke-width="2" />
      <rect x="8" y="10" width="30" height="6" rx="3" fill={C.fg} />
      <rect x="8" y="24" width="46" height="4" rx="2" fill={C.border} />
      <rect x="4" y="33" width="54" height="10" rx="2" fill={mark} opacity="0.35" />
      <rect x="8" y="36" width="40" height="4" rx="2" fill={C.fg} />
      <rect x="8" y="48" width="44" height="4" rx="2" fill={C.border} />
      <rect x="8" y="58" width="36" height="4" rx="2" fill={C.border} />
    </g>
  );
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      {page(30, C.muted)}
      {page(108, C.accent)}
      <path d="M96 48h8M100 44v8" stroke={C.accent} stroke-width="2.5" stroke-linecap="round" />
    </svg>
  );
}
