import { C, VIEWBOX } from './kit';

/** Three clips placed end to end into one track. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <rect x="10" y="14" width="56" height="30" rx="4" fill={C.paper} stroke={C.border} stroke-width="2" />
      <rect x="72" y="14" width="56" height="30" rx="4" fill={C.paper} stroke={C.border} stroke-width="2" />
      <rect x="134" y="14" width="56" height="30" rx="4" fill={C.paper} stroke={C.border} stroke-width="2" />
      <path d="M17.0 25.5 V32.5 M23.0 23.0 V35.0 M29.0 20.5 V37.5 M35.0 24.0 V34.0 M41.0 22.0 V36.0 M47.0 19.5 V38.5 M53.0 23.5 V34.5 M59.0 25.0 V33.0" stroke={C.accent} stroke-width="3" stroke-linecap="round" />
      <path d="M79.0 25.5 V32.5 M85.0 23.0 V35.0 M91.0 20.5 V37.5 M97.0 24.0 V34.0 M103.0 22.0 V36.0 M109.0 19.5 V38.5 M115.0 23.5 V34.5 M121.0 25.0 V33.0" stroke={C.muted} stroke-width="3" stroke-linecap="round" />
      <path d="M141.0 25.5 V32.5 M147.0 23.0 V35.0 M153.0 20.5 V37.5 M159.0 24.0 V34.0 M165.0 22.0 V36.0 M171.0 19.5 V38.5 M177.0 23.5 V34.5 M183.0 25.0 V33.0" stroke={C.accent} stroke-width="3" stroke-linecap="round" />
      <path d="M100 48 V58 M94 52 L100 58 L106 52" stroke={C.fg} stroke-width="2" fill="none" stroke-linecap="round" />
      <rect x="10" y="62" width="180" height="30" rx="4" fill={C.accentSoft} stroke={C.accent} stroke-width="2" />
      <path d="M17.6 73.5 V80.5 M24.8 71.0 V83.0 M31.9 68.5 V85.5 M39.1 72.0 V82.0 M46.3 70.0 V84.0 M53.4 67.5 V86.5 M60.6 71.5 V82.5 M67.8 73.0 V81.0 M74.9 69.5 V84.5 M82.1 68.0 V86.0 M89.2 72.5 V81.5 M96.4 70.5 V83.5 M103.6 69.0 V85.0 M110.8 72.0 V82.0 M117.9 74.0 V80.0 M125.1 71.0 V83.0 M132.3 68.5 V85.5 M139.4 70.0 V84.0 M146.6 73.0 V81.0 M153.8 71.5 V82.5 M160.9 73.5 V80.5 M168.1 71.0 V83.0 M175.3 68.5 V85.5 M182.4 72.0 V82.0" stroke={C.accent} stroke-width="3" stroke-linecap="round" />
    </svg>
  );
}
