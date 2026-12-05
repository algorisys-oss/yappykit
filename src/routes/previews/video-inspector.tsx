import { C, VIEWBOX } from './kit';

/** A film frame beside a short table of what is in it. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <rect x="16" y="22" width="72" height="54" rx="4" fill={C.accentSoft} stroke={C.fg} stroke-width="2" />
      <path d="M46 38v22l18-11z" fill={C.accent} />
      <g fill={C.border}>
        <rect x="104" y="20" width="24" height="6" rx="3" />
        <rect x="104" y="36" width="20" height="6" rx="3" />
        <rect x="104" y="52" width="26" height="6" rx="3" />
        <rect x="104" y="68" width="18" height="6" rx="3" />
      </g>
      <g fill={C.fg}>
        <rect x="140" y="20" width="44" height="6" rx="3" />
        <rect x="140" y="52" width="36" height="6" rx="3" />
        <rect x="140" y="68" width="40" height="6" rx="3" />
      </g>
      <rect x="140" y="36" width="30" height="6" rx="3" fill={C.accent} />
    </svg>
  );
}
