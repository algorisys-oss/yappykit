import { C, VIEWBOX } from './kit';

/** A frame with a dashed box dragged over part of it and the outside dimmed. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <rect x="30" y="14" width="140" height="78" rx="4" fill={C.border} stroke={C.border} stroke-width="2" />
      <rect x="70" y="30" width="62" height="46" fill={C.accentSoft} />
      <circle cx="92" cy="48" r="8" fill={C.accent} />
      <path d="M78 72l16-14 10 8 14-12 10 18z" fill={C.accent} />
      <rect x="70" y="30" width="62" height="46" fill="none" stroke={C.accent} stroke-width="2.5" stroke-dasharray="5 3" />
      <g fill={C.paper} stroke={C.accent} stroke-width="2">
        <rect x="66" y="26" width="8" height="8" />
        <rect x="128" y="72" width="8" height="8" />
      </g>
    </svg>
  );
}
