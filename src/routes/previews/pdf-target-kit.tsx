import { C, VIEWBOX, MONO } from './kit';

/** A tall PDF page squeezed into a small one, with the size limit it now fits. */
export function PdfTargetPreview(props: { limit: string }) {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <rect x="28" y="14" width="56" height="76" rx="4" fill={C.paper} stroke={C.border} stroke-width="2" />
      <rect x="38" y="26" width="36" height="5" rx="2" fill={C.muted} />
      <rect x="38" y="36" width="30" height="5" rx="2" fill={C.muted} />
      <rect x="38" y="46" width="36" height="20" rx="2" fill={C.accentSoft} />
      <rect x="38" y="72" width="26" height="5" rx="2" fill={C.muted} />
      <path d="M94 52 h20 m-6 -6 l6 6 l-6 6" fill="none" stroke={C.fg} stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" />
      <rect x="124" y="32" width="30" height="40" rx="3" fill={C.paper} stroke={C.accent} stroke-width="2" />
      <rect x="130" y="40" width="18" height="4" rx="1.5" fill={C.muted} />
      <rect x="130" y="48" width="18" height="10" rx="1.5" fill={C.accentSoft} />
      <text x="139" y="88" text-anchor="middle" font-family={MONO} font-size="11" font-weight="700" fill={C.accent}>
        {props.limit}
      </text>
    </svg>
  );
}
