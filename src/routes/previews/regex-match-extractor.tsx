import { C, MONO, VIEWBOX } from './kit';

/** Text with matches highlighted, pulled out into a list. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <rect x="10" y="12" width="104" height="80" rx="6" fill={C.paper} stroke={C.border} stroke-width="2" />
      <g font-family={MONO} font-size="8" font-weight="700">
        <rect x="45" y="22" width="26" height="13" rx="2" fill={C.accentSoft} />
        <text x="18" y="32" fill={C.muted}>order</text>
        <text x="48" y="32" fill={C.accent}>1042</text>
        <text x="75" y="32" fill={C.muted}>paid</text>
        <rect x="45" y="44" width="26" height="13" rx="2" fill={C.accentSoft} />
        <text x="18" y="54" fill={C.muted}>order</text>
        <text x="48" y="54" fill={C.accent}>1043</text>
        <text x="75" y="54" fill={C.muted}>void</text>
        <rect x="45" y="66" width="26" height="13" rx="2" fill={C.accentSoft} />
        <text x="18" y="76" fill={C.muted}>order</text>
        <text x="48" y="76" fill={C.accent}>1044</text>
        <text x="75" y="76" fill={C.muted}>paid</text>
      </g>
      <path d="M120 52 h12 m-3.5 -3.5 l3.5 3.5 l-3.5 3.5" stroke={C.accent} stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round" />
      <rect x="140" y="12" width="50" height="80" rx="6" fill={C.paper} stroke={C.accent} stroke-width="2" />
      <g font-family={MONO} font-size="9" font-weight="700" fill={C.fg}>
        <text x="150" y="34">1042</text>
        <text x="150" y="56">1043</text>
        <text x="150" y="78">1044</text>
      </g>
    </svg>
  );
}
