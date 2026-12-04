import { C, MONO, VIEWBOX } from './kit';

/** A cheque with the figure in its box and the amount line written out. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <rect x="8" y="14" width="184" height="78" rx="6" fill={C.paper} stroke={C.border} stroke-width="2" />
      <rect x="132" y="24" width="50" height="18" rx="3" fill={C.accentSoft} stroke={C.accent} stroke-width="1.5" />
      <text x="157" y="37" text-anchor="middle" font-family={MONO} font-size="9" font-weight="700" fill={C.fg}>
        1,234.50
      </text>
      <text x="18" y="58" font-size="8.5" font-style="italic" fill={C.accent}>
        One thousand two hundred
      </text>
      <text x="18" y="70" font-size="8.5" font-style="italic" fill={C.accent}>
        thirty-four and 50/100
      </text>
      <path d="M18 61 H182 M18 73 H182" stroke={C.border} stroke-width="1" />
      <path d="M120 86 H182" stroke={C.muted} stroke-width="1.5" stroke-linecap="round" />
    </svg>
  );
}
