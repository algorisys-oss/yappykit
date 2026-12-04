import { C, MONO, VIEWBOX } from './kit';

/** Dotted keys rebuilt into a nested object. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <rect x="10" y="12" width="84" height="80" rx="6" fill={C.paper} stroke={C.border} stroke-width="2" />
      <g font-family={MONO} font-size="7.5" font-weight="700" fill={C.muted}>
        <text x="16" y="36">user.name</text>
        <text x="16" y="54">user.city</text>
        <text x="16" y="72">tags.0</text>
      </g>
      <g stroke={C.accent} stroke-width="3" stroke-linecap="round" stroke-linejoin="round" fill="none">
        <path d="M99 52 h10" />
        <path d="M105 47 l5 5 l-5 5" />
      </g>
      <rect x="114" y="12" width="76" height="80" rx="6" fill={C.paper} stroke={C.accent} stroke-width="2" />
      <g font-family={MONO} font-size="8" font-weight="700">
        <text x="120" y="28" fill={C.accent}>user:</text>
        <text x="130" y="42" fill={C.fg}>name</text>
        <text x="130" y="56" fill={C.fg}>city</text>
        <text x="120" y="72" fill={C.accent}>tags:</text>
        <text x="130" y="86" fill={C.fg}>[ … ]</text>
      </g>
    </svg>
  );
}
