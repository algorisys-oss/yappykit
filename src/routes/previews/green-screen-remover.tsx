import { C, VIEWBOX } from './kit';

/** A figure in front of a screen, then the same figure with the screen gone. */
export function Preview() {
  const checks = [];
  for (let y = 0; y < 6; y++) for (let x = 0; x < 6; x++) if ((x + y) % 2 === 0) checks.push(<rect x={116 + x * 12} y={16 + y * 12} width="12" height="12" fill={C.border} />);
  const person = (dx: number) => (
    <g>
      <circle cx={48 + dx} cy="38" r="10" fill={C.paper} stroke={C.fg} stroke-width="2" />
      <path d={`M${30 + dx} 88 Q${30 + dx} 54 ${48 + dx} 54 Q${66 + dx} 54 ${66 + dx} 88 Z`} fill={C.paper} stroke={C.fg} stroke-width="2" />
    </g>
  );
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <rect x="12" y="16" width="72" height="72" rx="4" fill={C.accent} />
      {person(0)}
      <path d="M92 52 H108" stroke={C.muted} stroke-width="2" />
      <path d="M102 46 L108 52 L102 58" fill="none" stroke={C.muted} stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
      <rect x="116" y="16" width="72" height="72" rx="4" fill={C.paper} />
      {checks}
      <rect x="116" y="16" width="72" height="72" rx="4" fill="none" stroke={C.border} stroke-width="2" />
      {person(104)}
    </svg>
  );
}
