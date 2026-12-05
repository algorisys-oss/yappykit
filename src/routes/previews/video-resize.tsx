import { C, MONO, VIEWBOX } from './kit';

/** A large frame and a smaller one of the same shape, with the target named. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <rect x="14" y="16" width="100" height="58" rx="4" fill={C.paper} stroke={C.border} stroke-width="2" />
      <path d="M58 35v20l16-10z" fill={C.muted} />
      <path d="M120 70l14-12" stroke={C.accent} stroke-width="3" stroke-linecap="round" />
      <path d="M126 58h8v8" stroke={C.accent} stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round" />
      <rect x="138" y="44" width="50" height="30" rx="3" fill={C.accentSoft} stroke={C.fg} stroke-width="2" />
      <path d="M159 53v12l9-6z" fill={C.accent} />
      <text x="163" y="92" text-anchor="middle" font-family={MONO} font-size="11" font-weight="700" fill={C.accent}>
        720p
      </text>
    </svg>
  );
}
