import { C, VIEWBOX } from './kit';

/** A wide screen and a phone sharing one soft gradient wallpaper. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <defs>
        <linearGradient id="background-preview-g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stop-color={C.accent} />
          <stop offset="1" stop-color={C.accentSoft} />
        </linearGradient>
      </defs>
      <rect x="14" y="14" width="124" height="72" rx="5" fill="url(#background-preview-g)" stroke={C.border} stroke-width="2" />
      <rect x="66" y="86" width="20" height="6" fill={C.border} />
      <rect x="150" y="18" width="38" height="74" rx="7" fill="url(#background-preview-g)" stroke={C.fg} stroke-width="2" />
      <circle cx="40" cy="36" r="3" fill={C.paper} opacity="0.5" />
      <circle cx="104" cy="62" r="2" fill={C.paper} opacity="0.5" />
    </svg>
  );
}
