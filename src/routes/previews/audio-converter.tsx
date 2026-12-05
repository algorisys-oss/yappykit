import { C, VIEWBOX } from './kit';

/** One recording in, a choice of formats out. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <rect x="10" y="22" width="78" height="60" rx="6" fill={C.paper} stroke={C.border} stroke-width="2" />
      <path d="M18.8 45.0 V59.0 M24.2 40.0 V64.0 M29.8 35.0 V69.0 M35.2 42.0 V62.0 M40.8 38.0 V66.0 M46.2 33.0 V71.0 M51.8 41.0 V63.0 M57.2 44.0 V60.0 M62.8 37.0 V67.0 M68.2 34.0 V70.0 M73.8 43.0 V61.0 M79.2 39.0 V65.0" stroke={C.accent} stroke-width="3" stroke-linecap="round" />
      <path d="M96 52 H116 M110 46 L116 52 L110 58" stroke={C.fg} stroke-width="2.5" fill="none" stroke-linecap="round" stroke-linejoin="round" />
      <rect x="124" y="14" width="66" height="22" rx="4" fill={C.accentSoft} stroke={C.border} stroke-width="1.5" />
      <rect x="124" y="41" width="66" height="22" rx="4" fill={C.accent} stroke={C.border} stroke-width="1.5" />
      <rect x="124" y="68" width="66" height="22" rx="4" fill={C.accentSoft} stroke={C.border} stroke-width="1.5" />
    </svg>
  );
}
