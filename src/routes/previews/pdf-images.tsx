import { C, VIEWBOX } from './kit';

/** A PDF page holding two pictures, and the pictures lifted out as files. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <path d="M20 8 H64 L78 22 V96 H20 Z" fill={C.paper} stroke={C.border} stroke-width="2" stroke-linejoin="round" />
      <path d="M64 8 V22 H78" fill="none" stroke={C.border} stroke-width="2" stroke-linejoin="round" />
      <rect x="28" y="28" width="42" height="24" rx="2" fill={C.accentSoft} stroke={C.accent} stroke-width="1.5" />
      <path d="M28 60 H70 M28 66 H62" stroke={C.muted} stroke-width="2" stroke-linecap="round" />
      <rect x="28" y="74" width="20" height="16" rx="2" fill={C.accentSoft} stroke={C.accent} stroke-width="1.5" />
      <path d="M88 52 H110" stroke={C.muted} stroke-width="2" />
      <path d="M104 46 L110 52 L104 58" fill="none" stroke={C.muted} stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
      <rect x="120" y="14" width="64" height="40" rx="3" fill={C.accentSoft} stroke={C.accent} stroke-width="2" />
      <path d="M126 48 L142 30 L154 42 L162 36 L178 48 Z" fill={C.accent} />
      <rect x="120" y="62" width="34" height="30" rx="3" fill={C.accentSoft} stroke={C.accent} stroke-width="2" />
      <circle cx="137" cy="77" r="7" fill={C.accent} />
    </svg>
  );
}
