import { C, MONO, VIEWBOX } from './kit';

/** A document, a padlock, and the same file sealed as report.pdf.enc. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <path d="M14 10 h38 l14 14 v62 h-52 z" fill={C.paper} stroke={C.border} stroke-width="2" stroke-linejoin="round" />
      <path d="M52 10 v14 h14" fill="none" stroke={C.border} stroke-width="2" stroke-linejoin="round" />
      <g stroke={C.muted} stroke-width="3" stroke-linecap="round">
        <path d="M22 38 h34" />
        <path d="M22 48 h28" />
        <path d="M22 58 h34" />
        <path d="M22 68 h20" />
      </g>
      <path d="M76 48 h14" stroke={C.accent} stroke-width="2" stroke-linecap="round" />
      <path d="M86 44 l4 4 -4 4" fill="none" stroke={C.accent} stroke-width="2" stroke-linecap="round" />
      <path d="M100 10 h70 l14 14 v62 h-84 z" fill={C.accentSoft} stroke={C.accent} stroke-width="2" stroke-linejoin="round" />
      <rect x="131" y="38" width="22" height="18" rx="3" fill={C.accent} />
      <path d="M135 38 v-5 a7 7 0 0 1 14 0 v5" fill="none" stroke={C.accent} stroke-width="3" />
      <text x="142" y="76" font-family={MONO} font-size="8" font-weight="700" fill={C.fg} text-anchor="middle">
        report.pdf.enc
      </text>
    </svg>
  );
}
