import { C, MONO, VIEWBOX } from './kit';

/** A gross price split into its net part and its VAT part, the sum the tool does. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <rect x="10" y="20" width="180" height="22" rx="5" fill={C.paper} stroke={C.border} stroke-width="2" />
      <text x="100" y="35" text-anchor="middle" font-family={MONO} font-size="11" font-weight="700" fill={C.fg}>
        120.00
      </text>
      <path d="M40 46 v8 M160 46 v8" stroke={C.border} stroke-width="1.5" stroke-linecap="round" />
      <rect x="10" y="58" width="150" height="26" rx="5" fill={C.accentSoft} stroke={C.accent} stroke-width="2" />
      <text x="85" y="75" text-anchor="middle" font-family={MONO} font-size="11" font-weight="700" fill={C.fg}>
        100.00
      </text>
      <rect x="164" y="58" width="26" height="26" rx="5" fill={C.accent} />
      <text x="177" y="75" text-anchor="middle" font-family={MONO} font-size="9" font-weight="700" fill={C.paper}>
        20
      </text>
      <text x="100" y="98" text-anchor="middle" font-size="7" font-weight="700" fill={C.muted}>
        NET + VAT
      </text>
    </svg>
  );
}
