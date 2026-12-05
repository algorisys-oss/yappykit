import { C, VIEWBOX, MONO } from './kit';

/** A monitor showing a window and a pointer, with the record mark and a time. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <rect x="40" y="10" width="120" height="74" rx="6" fill={C.paper} stroke={C.fg} stroke-width="2" />
      <path d="M100 84v10M80 96h40" stroke={C.fg} stroke-width="3" stroke-linecap="round" />
      <rect x="54" y="30" width="70" height="44" rx="3" fill={C.paper} stroke={C.muted} stroke-width="2" />
      <path d="M54 38h70" stroke={C.muted} stroke-width="2" />
      <rect x="62" y="46" width="36" height="5" rx="2" fill={C.border} />
      <rect x="62" y="57" width="50" height="5" rx="2" fill={C.border} />
      <path d="M128 52l0 18 5-5 4 8 4-2-4-8 7 0z" fill={C.fg} />
      <circle cx="54" cy="20" r="4" fill={C.accent} />
      <text x="63" y="24" font-family={MONO} font-size="11" font-weight="700" fill={C.fg}>
        REC 2:17
      </text>
    </svg>
  );
}
