import { C, VIEWBOX } from './kit';

/** A picture with outlined captions across the top and the bottom. */
export function Preview() {
  const caption = (y: number, w: number) => (
    <rect x={100 - w / 2} y={y} width={w} height="10" rx="2" fill={C.paper} stroke={C.fg} stroke-width="2.5" />
  );
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <rect x="40" y="8" width="120" height="88" rx="5" fill={C.accentSoft} stroke={C.fg} stroke-width="2" />
      <circle cx="100" cy="54" r="16" fill={C.accent} />
      <path d="M92 52h0M108 52h0" stroke={C.paper} stroke-width="4" stroke-linecap="round" />
      <path d="M93 60q7 6 14 0" fill="none" stroke={C.paper} stroke-width="2.5" stroke-linecap="round" />
      {caption(16, 92)}
      {caption(78, 70)}
    </svg>
  );
}
