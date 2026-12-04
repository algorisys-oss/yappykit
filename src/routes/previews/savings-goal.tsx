import { C, VIEWBOX } from './kit';

/** Monthly deposits stacking up to a flagged target line. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <path d="M18 90 H182" stroke={C.border} stroke-width="2" stroke-linecap="round" />
      <path d="M18 24 H182" stroke={C.muted} stroke-width="1.5" stroke-dasharray="4 3" />
      <rect x="26" y="78" width="18" height="12" rx="2" fill={C.accentSoft} stroke={C.accent} stroke-width="1" />
      <rect x="52" y="68" width="18" height="22" rx="2" fill={C.accentSoft} stroke={C.accent} stroke-width="1" />
      <rect x="78" y="58" width="18" height="32" rx="2" fill={C.accentSoft} stroke={C.accent} stroke-width="1" />
      <rect x="104" y="47" width="18" height="43" rx="2" fill={C.accentSoft} stroke={C.accent} stroke-width="1" />
      <rect x="130" y="36" width="18" height="54" rx="2" fill={C.accentSoft} stroke={C.accent} stroke-width="1" />
      <rect x="156" y="24" width="18" height="66" rx="2" fill={C.accent} />
      <path d="M165 24 V6" stroke={C.fg} stroke-width="2" stroke-linecap="round" />
      <path d="M165 6 L180 10 L165 14 Z" fill={C.accent} />
    </svg>
  );
}
