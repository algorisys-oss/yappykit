import { C, VIEWBOX } from './kit';

/** A screenshot-like card with one line blacked out solid and a face square pixelated. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <rect x="24" y="12" width="152" height="80" rx="6" fill={C.paper} stroke={C.fg} stroke-width="2" />
      <g>
        <rect x="36" y="24" width="12" height="12" fill={C.accentSoft} />
        <rect x="48" y="24" width="12" height="12" fill={C.accent} />
        <rect x="36" y="36" width="12" height="12" fill={C.accent} />
        <rect x="48" y="36" width="12" height="12" fill={C.muted} />
        <rect x="36" y="48" width="12" height="12" fill={C.muted} />
        <rect x="48" y="48" width="12" height="12" fill={C.accentSoft} />
      </g>
      <rect x="72" y="26" width="64" height="7" rx="2" fill={C.muted} />
      <rect x="72" y="40" width="92" height="12" rx="1" fill={C.fg} />
      <rect x="72" y="58" width="48" height="7" rx="2" fill={C.muted} />
      <rect x="36" y="74" width="128" height="7" rx="2" fill={C.border} />
      <rect x="70" y="38" width="96" height="16" fill="none" stroke={C.accent} stroke-width="2" stroke-dasharray="4 3" />
    </svg>
  );
}
