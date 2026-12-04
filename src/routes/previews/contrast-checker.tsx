import { C, MONO, VIEWBOX } from './kit';

/** The same letters on a strong and a weak background, one ticked and one crossed. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <rect x="14" y="14" width="80" height="58" rx="6" fill={C.fg} />
      <text x="54" y="52" text-anchor="middle" font-size="24" font-weight="700" fill={C.paper}>
        Aa
      </text>
      <rect x="106" y="14" width="80" height="58" rx="6" fill={C.accentSoft} stroke={C.border} />
      <text x="146" y="52" text-anchor="middle" font-size="24" font-weight="700" fill={C.paper}>
        Aa
      </text>
      <path d="M44 86 l6 6 l12 -12" fill="none" stroke={C.accent} stroke-width="3" stroke-linecap="round" stroke-linejoin="round" />
      <text x="70" y="92" font-family={MONO} font-size="10" fill={C.muted}>
        15:1
      </text>
      <path d="M138 80 l12 12 M150 80 l-12 12" fill="none" stroke={C.muted} stroke-width="3" stroke-linecap="round" />
      <text x="158" y="92" font-family={MONO} font-size="10" fill={C.muted}>
        1.3
      </text>
    </svg>
  );
}
