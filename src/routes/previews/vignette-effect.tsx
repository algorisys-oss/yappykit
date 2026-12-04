import { C, VIEWBOX } from './kit';

/** A photo whose edges fade smoothly to dark around an untouched oval in the middle. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <defs>
        <radialGradient id="vignette-effect-preview-g" cx="0.5" cy="0.5" r="0.72">
          <stop offset="0.45" stop-color={C.fg} stop-opacity="0" />
          <stop offset="1" stop-color={C.fg} stop-opacity="0.85" />
        </radialGradient>
        <clipPath id="vignette-effect-preview-c">
          <rect x="32" y="12" width="136" height="80" rx="5" />
        </clipPath>
      </defs>
      <g clip-path="url(#vignette-effect-preview-c)">
        <rect x="32" y="12" width="136" height="80" fill={C.paper} />
        <circle cx="100" cy="44" r="13" fill={C.accent} />
        <path d="M32 92 L70 62 L96 78 L126 56 L168 86 V92 Z" fill={C.accentSoft} stroke={C.accent} stroke-width="1.5" />
        <rect x="32" y="12" width="136" height="80" fill="url(#vignette-effect-preview-g)" />
      </g>
      <rect x="32" y="12" width="136" height="80" rx="5" fill="none" stroke={C.border} stroke-width="2" />
    </svg>
  );
}
