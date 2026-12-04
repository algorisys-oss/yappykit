import { C, MONO, VIEWBOX } from './kit';

/** A 16:9 frame and its smaller copy at the same shape. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <rect x="12" y="20" width="96" height="54" rx="4" fill={C.paper} stroke={C.border} stroke-width="2" />
      <rect x="124" y="38" width="64" height="36" rx="4" fill={C.accentSoft} stroke={C.accent} stroke-width="2" />
      <text x="60" y="52" text-anchor="middle" font-family={MONO} font-size="16" font-weight="700" fill={C.fg}>
        1920:1080
      </text>
      <text x="156" y="61" text-anchor="middle" font-family={MONO} font-size="14" font-weight="700" fill={C.accent}>
        16:9
      </text>
      <path d="M12 88 H108 M124 88 H188" stroke={C.muted} stroke-width="1.5" stroke-dasharray="3 3" />
    </svg>
  );
}
