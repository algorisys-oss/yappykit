import { C, VIEWBOX } from './kit';

/** A play button over a stack of channel bars. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <rect x="20" y="30" width="62" height="44" rx="12" fill={C.accent} />
      <path d="M44 41 L62 52 L44 63 Z" fill={C.paper} />
      {[70, 52, 40, 28].map((w, i) => (
        <g>
          <circle cx="104" cy={26 + i * 18} r="5" fill={C.muted} />
          <rect x="114" y={22 + i * 18} width={w} height="8" rx="3" fill={C.accentSoft} />
        </g>
      ))}
    </svg>
  );
}
