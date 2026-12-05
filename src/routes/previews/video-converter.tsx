import { C, VIEWBOX } from './kit';

/** One video file becoming another: the frame carries across, the box changes. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <rect x="14" y="20" width="62" height="64" rx="5" fill={C.paper} stroke={C.border} stroke-width="2" />
      <rect x="22" y="30" width="46" height="34" rx="3" fill={C.accentSoft} />
      <path d="M40 39v16l13-8z" fill={C.muted} />
      <rect x="26" y="70" width="38" height="6" rx="3" fill={C.border} />
      <path d="M86 52h26" stroke={C.accent} stroke-width="3" stroke-linecap="round" />
      <path d="M106 45l8 7-8 7" stroke={C.accent} stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round" />
      <rect x="124" y="20" width="62" height="64" rx="5" fill={C.paper} stroke={C.fg} stroke-width="2" />
      <rect x="132" y="30" width="46" height="34" rx="3" fill={C.accentSoft} />
      <path d="M150 39v16l13-8z" fill={C.accent} />
      <rect x="136" y="70" width="38" height="6" rx="3" fill={C.accent} />
    </svg>
  );
}
