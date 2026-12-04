import { C, VIEWBOX } from './kit';

/** A browser window beside the facts it reports about itself, ticked off. */
export function Preview() {
  const rows = [30, 46, 62, 78];
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <rect x="10" y="18" width="76" height="68" rx="6" fill={C.paper} stroke={C.border} stroke-width="2" />
      <path d="M10 32 H86" stroke={C.border} stroke-width="2" />
      <circle cx="19" cy="25" r="2.5" fill={C.accent} />
      <circle cx="27" cy="25" r="2.5" fill={C.accentSoft} />
      <circle cx="35" cy="25" r="2.5" fill={C.accentSoft} />
      <rect x="20" y="42" width="56" height="34" rx="3" fill={C.accentSoft} stroke={C.accent} stroke-width="1.5" />
      {rows.map((y, i) => (
        <g>
          <rect x="100" y={y - 6} width="10" height="10" rx="2" fill={i === 3 ? C.paper : C.accent} stroke={C.accent} stroke-width="1.5" />
          <path d={`M118 ${y - 1} H${i % 2 ? 170 : 186}`} stroke={C.border} stroke-width="4" stroke-linecap="round" />
        </g>
      ))}
    </svg>
  );
}
