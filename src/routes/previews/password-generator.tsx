import { C, MONO, VIEWBOX } from './kit';

/** A random password with its four kinds of character, and the strength its rules give. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <rect x="10" y="14" width="180" height="28" rx="6" fill={C.paper} stroke={C.accent} stroke-width="2" />
      <text x="100" y="33" text-anchor="middle" font-family={MONO} font-size="11" font-weight="700" fill={C.fg}>
        k7#Rq2!vZm9@Lp4x
      </text>
      <g font-family={MONO} font-size="8" font-weight="700" text-anchor="middle">
        <rect x="10" y="52" width="40" height="18" rx="4" fill={C.accentSoft} />
        <text x="30" y="64" fill={C.fg}>a-z</text>
        <rect x="56" y="52" width="40" height="18" rx="4" fill={C.accentSoft} />
        <text x="76" y="64" fill={C.fg}>A-Z</text>
        <rect x="102" y="52" width="40" height="18" rx="4" fill={C.accentSoft} />
        <text x="122" y="64" fill={C.fg}>0-9</text>
        <rect x="148" y="52" width="42" height="18" rx="4" fill={C.accentSoft} />
        <text x="169" y="64" fill={C.fg}>#!@</text>
      </g>
      <rect x="10" y="82" width="180" height="8" rx="4" fill={C.paper} stroke={C.border} stroke-width="1.5" />
      <rect x="10" y="82" width="160" height="8" rx="4" fill={C.accent} />
    </svg>
  );
}
