import { C, VIEWBOX } from './kit';

/** A spinner ring beside bouncing dots. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <circle cx="68" cy="52" r="24" fill="none" stroke={C.accentSoft} stroke-width="7" />
      <path d="M68 28 A24 24 0 0 1 92 52" fill="none" stroke={C.accent} stroke-width="7" stroke-linecap="round" />
      <circle cx="120" cy="56" r="6" fill={C.muted} />
      <circle cx="138" cy="46" r="7" fill={C.accent} />
      <circle cx="156" cy="56" r="6" fill={C.muted} />
    </svg>
  );
}
