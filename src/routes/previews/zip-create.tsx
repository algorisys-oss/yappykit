import { C, VIEWBOX } from './kit';

/** Three loose files going into one zipped archive. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <path d="M20 14h22l8 8v26H20z" fill={C.paper} stroke={C.fg} stroke-width="2" stroke-linejoin="round" />
      <path d="M24 58h22l8 8v26H24z" fill={C.paper} stroke={C.fg} stroke-width="2" stroke-linejoin="round" />
      <path d="M62 36h22l8 8v26H62z" fill={C.accentSoft} stroke={C.fg} stroke-width="2" stroke-linejoin="round" />
      <path d="M102 52h20" stroke={C.muted} stroke-width="2" stroke-linecap="round" />
      <path d="M117 46l6 6-6 6" fill="none" stroke={C.muted} stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
      <rect x="132" y="18" width="52" height="70" rx="5" fill={C.accentSoft} stroke={C.fg} stroke-width="2" />
      <path d="M158 18v10h-4v6h4v6h-4v6h4v6h-4" fill="none" stroke={C.fg} stroke-width="2" />
      <rect x="152" y="58" width="12" height="14" rx="2" fill={C.accent} stroke={C.fg} stroke-width="2" />
    </svg>
  );
}
