import { C, VIEWBOX } from './kit';

/** A screenshot in a window with the title on the left and minimise, maximise and close on the right. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <rect x="30" y="10" width="140" height="86" rx="5" fill={C.paper} stroke={C.border} stroke-width="2" />
      <path d="M30 28 H170" stroke={C.border} stroke-width="2" />
      <rect x="38" y="16" width="34" height="6" rx="3" fill={C.border} />
      <g fill="none" stroke={C.muted} stroke-width="1.5" stroke-linecap="round">
        <path d="M128 19 H134" />
        <rect x="143" y="16" width="6" height="6" />
        <path d="M158 16 L164 22 M164 16 L158 22" stroke={C.accent} />
      </g>
      <path d="M44 84 L76 50 L96 70 L110 60 L156 84 Z" fill={C.accentSoft} stroke={C.accent} stroke-width="1.5" stroke-linejoin="round" />
    </svg>
  );
}
