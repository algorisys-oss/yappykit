import { C, VIEWBOX } from './kit';

/** A square-cornered picture becoming one with round corners on a see-through ground. */
export function Preview() {
  const checks = [];
  for (let y = 0; y < 5; y++) for (let x = 0; x < 5; x++) if ((x + y) % 2 === 0) checks.push(<rect x={112 + x * 14} y={14 + y * 15} width="14" height="15" fill={C.border} opacity="0.5" />);
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <rect x="18" y="20" width="62" height="62" fill={C.paper} stroke={C.border} stroke-width="2" />
      <path d="M24 76 L42 50 L54 62 L62 56 L76 76 Z" fill={C.accentSoft} stroke={C.accent} stroke-width="1.5" stroke-linejoin="round" />
      <path d="M88 51 H102" stroke={C.accent} stroke-width="2" stroke-linecap="round" />
      <path d="M97 46 L103 51 L97 56" fill="none" stroke={C.accent} stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
      {checks}
      <rect x="116" y="18" width="62" height="66" rx="16" fill={C.paper} stroke={C.accent} stroke-width="2" />
      <path d="M124 76 L142 50 L154 62 L162 56 L174 74" fill={C.accentSoft} stroke={C.accent} stroke-width="1.5" stroke-linejoin="round" />
    </svg>
  );
}
