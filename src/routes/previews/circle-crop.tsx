import { C, VIEWBOX } from './kit';

/** A photo with a circle placed on the face, and the round picture it becomes. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <rect x="12" y="14" width="96" height="76" rx="4" fill={C.paper} stroke={C.border} stroke-width="2" />
      <circle cx="56" cy="44" r="12" fill={C.accentSoft} stroke={C.accent} stroke-width="1.5" />
      <path d="M36 90 Q56 58 76 90" fill={C.accentSoft} stroke={C.accent} stroke-width="1.5" />
      <circle cx="56" cy="52" r="30" fill="none" stroke={C.accent} stroke-width="2" stroke-dasharray="5 3" />
      <path d="M114 52 H128" stroke={C.accent} stroke-width="2" stroke-linecap="round" />
      <path d="M123 47 L129 52 L123 57" fill="none" stroke={C.accent} stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
      <clipPath id="circle-crop-preview-clip">
        <circle cx="162" cy="52" r="30" />
      </clipPath>
      <g clip-path="url(#circle-crop-preview-clip)">
        <rect x="130" y="20" width="64" height="64" fill={C.paper} />
        <circle cx="162" cy="44" r="12" fill={C.accentSoft} stroke={C.accent} stroke-width="1.5" />
        <path d="M142 90 Q162 58 182 90" fill={C.accentSoft} stroke={C.accent} stroke-width="1.5" />
      </g>
      <circle cx="162" cy="52" r="30" fill="none" stroke={C.accent} stroke-width="2" />
    </svg>
  );
}
