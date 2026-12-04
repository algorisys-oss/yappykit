import { C, MONO, VIEWBOX } from './kit';

/** A 16:9 screen with its pixel count, ratio and megapixels. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <rect x="10" y="14" width="112" height="63" rx="4" fill={C.accentSoft} stroke={C.accent} stroke-width="2" />
      <path d="M10 77 L122 14" stroke={C.accent} stroke-width="1.5" stroke-dasharray="3 3" />
      <path d="M56 90 h20 M66 77 v13" stroke={C.border} stroke-width="2" stroke-linecap="round" />
      <text x="66" y="46" text-anchor="middle" font-family={MONO} font-size="11" font-weight="700" fill={C.fg}>
        1920 × 1080
      </text>
      <rect x="132" y="14" width="58" height="30" rx="6" fill={C.paper} stroke={C.border} stroke-width="2" />
      <text x="161" y="34" text-anchor="middle" font-family={MONO} font-size="13" font-weight="700" fill={C.accent}>
        16:9
      </text>
      <rect x="132" y="50" width="58" height="30" rx="6" fill={C.paper} stroke={C.border} stroke-width="2" />
      <text x="161" y="70" text-anchor="middle" font-family={MONO} font-size="11" font-weight="700" fill={C.fg}>
        2.07 MP
      </text>
    </svg>
  );
}
