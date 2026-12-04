import { C, VIEWBOX } from './kit';

/** A flat button with a thick border and a hard shadow offset down and right. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <rect x="54" y="38" width="100" height="36" fill={C.fg} />
      <rect x="46" y="30" width="100" height="36" fill={C.accentSoft} stroke={C.fg} stroke-width="3" />
      <rect x="66" y="45" width="44" height="6" fill={C.fg} />
      <path d="M118 48 l8 0 m-4 -4 l4 4 l-4 4" stroke={C.fg} stroke-width="2.5" fill="none" stroke-linecap="square" />
    </svg>
  );
}
