import { C, MONO, VIEWBOX } from './kit';

/**
 * A caption whose blank line would be lost, and the same caption with the gap
 * held open and its hashtags gathered at the end.
 */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <rect x="8" y="10" width="78" height="84" rx="6" fill={C.paper} stroke={C.border} stroke-width="2" />
      <rect x="16" y="22" width="56" height="6" rx="3" fill={C.border} />
      <rect x="16" y="32" width="38" height="6" rx="3" fill={C.border} />
      <text x="58" y="38" fill={C.muted} font-size="8" font-family={MONO}>
        #a
      </text>
      <rect x="16" y="58" width="60" height="6" rx="3" fill={C.border} />
      <rect x="16" y="68" width="44" height="6" rx="3" fill={C.border} />
      <g stroke={C.accent} stroke-width="3" stroke-linecap="round" stroke-linejoin="round" fill="none">
        <path d="M92 52 h12" />
        <path d="M100 47 l5 5 l-5 5" />
      </g>
      <rect x="112" y="10" width="80" height="84" rx="6" fill={C.paper} stroke={C.accent} stroke-width="2" />
      <rect x="120" y="22" width="56" height="6" rx="3" fill={C.fg} />
      <rect x="120" y="32" width="38" height="6" rx="3" fill={C.fg} />
      <rect x="120" y="43" width="62" height="4" rx="2" fill={C.accentSoft} />
      <rect x="120" y="52" width="60" height="6" rx="3" fill={C.fg} />
      <rect x="120" y="62" width="44" height="6" rx="3" fill={C.fg} />
      <rect x="120" y="73" width="62" height="4" rx="2" fill={C.accentSoft} />
      <text x="120" y="88" fill={C.accent} font-size="8" font-weight="700" font-family={MONO}>
        #a #b #c
      </text>
    </svg>
  );
}
