import { C, VIEWBOX } from './kit';

/** One square picture cut to an iOS rounded square, an Android circle and a maskable safe zone. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <rect x="12" y="24" width="56" height="56" rx="13" fill={C.accent} />
      <circle cx="40" cy="52" r="13" fill={C.paper} />
      <circle cx="102" cy="52" r="28" fill={C.accent} />
      <circle cx="102" cy="52" r="13" fill={C.paper} />
      <rect x="136" y="24" width="56" height="56" fill={C.accentSoft} stroke={C.border} stroke-width="1.5" />
      <circle cx="164" cy="52" r="22.4" fill="none" stroke={C.fg} stroke-width="1.5" stroke-dasharray="4 3" />
      <circle cx="164" cy="52" r="13" fill={C.accent} />
    </svg>
  );
}
