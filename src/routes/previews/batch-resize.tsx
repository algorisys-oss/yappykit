import { C, VIEWBOX } from './kit';

/** Three pictures of different sizes coming out the same smaller size. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <rect x="10" y="14" width="56" height="42" rx="3" fill={C.paper} stroke={C.border} stroke-width="2" />
      <rect x="16" y="62" width="36" height="28" rx="3" fill={C.paper} stroke={C.border} stroke-width="2" />
      <rect x="58" y="62" width="22" height="30" rx="3" fill={C.paper} stroke={C.border} stroke-width="2" />
      <path d="M88 52 H112" stroke={C.muted} stroke-width="2" />
      <path d="M106 46 L112 52 L106 58" fill="none" stroke={C.muted} stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
      <rect x="124" y="22" width="28" height="21" rx="2" fill={C.accentSoft} stroke={C.accent} stroke-width="2" />
      <rect x="158" y="22" width="28" height="21" rx="2" fill={C.accentSoft} stroke={C.accent} stroke-width="2" />
      <rect x="124" y="52" width="28" height="21" rx="2" fill={C.accentSoft} stroke={C.accent} stroke-width="2" />
      <rect x="158" y="49" width="16" height="24" rx="2" fill={C.accentSoft} stroke={C.accent} stroke-width="2" />
      <path d="M124 86 H186" stroke={C.accent} stroke-width="1.5" />
      <path d="M124 82 V90 M186 82 V90" stroke={C.accent} stroke-width="1.5" />
    </svg>
  );
}
