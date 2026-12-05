import { C, VIEWBOX } from './kit';

/** An editable form field, and the same answer pressed flat into the page. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <rect x="14" y="16" width="72" height="72" rx="3" fill={C.paper} stroke={C.fg} stroke-width="2" />
      <rect x="22" y="28" width="28" height="4" rx="2" fill={C.muted} />
      <rect x="22" y="38" width="56" height="14" rx="2" fill={C.accentSoft} stroke={C.accent} stroke-width="2" />
      <rect x="27" y="43" width="26" height="4" rx="2" fill={C.fg} />
      <path d="M56 41v8" stroke={C.accent} stroke-width="2" />
      <path d="M94 52h12m-5-5 5 5-5 5" fill="none" stroke={C.muted} stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
      <rect x="114" y="16" width="72" height="72" rx="3" fill={C.paper} stroke={C.fg} stroke-width="2" />
      <rect x="122" y="28" width="28" height="4" rx="2" fill={C.muted} />
      <rect x="127" y="43" width="26" height="4" rx="2" fill={C.fg} />
      <path d="M122 52h56" stroke={C.border} stroke-width="1" />
    </svg>
  );
}
