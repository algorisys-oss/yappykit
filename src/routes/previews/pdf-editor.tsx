import { C, VIEWBOX } from './kit';

/** Three page thumbnails being reordered and turned, beside one page carrying a mark. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <rect x="16" y="12" width="28" height="36" rx="2" fill={C.paper} stroke={C.fg} stroke-width="1.5" />
      <rect x="21" y="19" width="18" height="3" rx="1.5" fill={C.muted} />
      <rect x="21" y="26" width="14" height="3" rx="1.5" fill={C.muted} />
      <rect x="12" y="60" width="36" height="28" rx="2" fill={C.paper} stroke={C.accent} stroke-width="2" />
      <rect x="17" y="66" width="22" height="3" rx="1.5" fill={C.muted} />
      <path d="M54 64 A10 10 0 1 1 54 80" fill="none" stroke={C.accent} stroke-width="2" stroke-linecap="round" />
      <path d="M50 78 L54 81 L57 77" fill="none" stroke={C.accent} stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
      <path d="M30 50 V57" stroke={C.muted} stroke-width="2" stroke-linecap="round" />
      <rect x="84" y="8" width="96" height="90" rx="3" fill={C.paper} stroke={C.fg} stroke-width="2" />
      <rect x="94" y="20" width="70" height="4" rx="2" fill={C.muted} />
      <rect x="92" y="30" width="62" height="10" rx="1" fill={C.accentSoft} />
      <rect x="94" y="33" width="58" height="4" rx="2" fill={C.muted} />
      <rect x="94" y="46" width="74" height="4" rx="2" fill={C.muted} />
      <rect x="94" y="56" width="50" height="4" rx="2" fill={C.muted} />
      <rect x="120" y="68" width="50" height="20" fill="none" stroke={C.accent} stroke-width="2" />
      <rect x="126" y="76" width="36" height="3" rx="1.5" fill={C.accent} />
    </svg>
  );
}
