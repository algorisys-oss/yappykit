import { C, VIEWBOX } from './kit';

/** A grid whose middle bulges outwards, as through a fisheye lens. */
export function Preview() {
  const lines = [];
  for (let i = -3; i <= 3; i++) {
    const k = i * 9;
    const bulge = (3 - Math.abs(i)) * 4 * Math.sign(i);
    lines.push(<path d={`M${100 + k} 16 Q${100 + k + bulge * 2} 52 ${100 + k} 88`} fill="none" stroke={C.muted} stroke-width="1.5" />);
    lines.push(<path d={`M64 ${52 + k} Q100 ${52 + k + bulge * 2} 136 ${52 + k}`} fill="none" stroke={C.muted} stroke-width="1.5" />);
  }
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <clipPath id="fisheye-filter-preview-c">
        <circle cx="100" cy="52" r="36" />
      </clipPath>
      <circle cx="100" cy="52" r="36" fill={C.accentSoft} />
      <g clip-path="url(#fisheye-filter-preview-c)">{lines}</g>
      <circle cx="100" cy="52" r="36" fill="none" stroke={C.accent} stroke-width="3" />
      <circle cx="88" cy="40" r="6" fill={C.paper} opacity="0.7" />
    </svg>
  );
}
