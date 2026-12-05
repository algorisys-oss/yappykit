import { C, VIEWBOX } from './kit';

/** A square photo with a ring, and how it looks once a platform cuts it round. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <rect x="20" y="14" width="76" height="76" rx="3" fill={C.accentSoft} stroke={C.border} stroke-width="2" />
      <circle cx="58" cy="44" r="13" fill={C.paper} stroke={C.accent} stroke-width="1.5" />
      <path d="M34 90 Q58 58 82 90" fill={C.paper} stroke={C.accent} stroke-width="1.5" />
      <circle cx="58" cy="52" r="35" fill="none" stroke={C.accent} stroke-width="4" />
      <path d="M106 52 H120" stroke={C.accent} stroke-width="2" stroke-linecap="round" />
      <path d="M115 47 L121 52 L115 57" fill="none" stroke={C.accent} stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
      <clipPath id="profile-picture-maker-clip">
        <circle cx="160" cy="52" r="30" />
      </clipPath>
      <g clip-path="url(#profile-picture-maker-clip)">
        <rect x="130" y="22" width="60" height="60" fill={C.accentSoft} />
        <circle cx="160" cy="46" r="11" fill={C.paper} stroke={C.accent} stroke-width="1.5" />
        <path d="M140 86 Q160 58 180 86" fill={C.paper} stroke={C.accent} stroke-width="1.5" />
      </g>
      <circle cx="160" cy="52" r="29" fill="none" stroke={C.accent} stroke-width="3" />
    </svg>
  );
}
