import { C, MONO, VIEWBOX } from './kit';

const BAD = 'var(--zen-color-error)';

/** A trailing comma caught, with its line and column. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <rect x="10" y="10" width="110" height="84" rx="6" fill={C.paper} stroke={C.border} stroke-width="2" />
      <g font-family={MONO} font-size="8" font-weight="700">
        <text x="18" y="28" fill={C.muted}>{'{'}</text>
        <text x="28" y="44" fill={C.muted}>"id": 7,</text>
        <rect x="14" y="50" width="102" height="13" rx="3" fill={BAD} opacity="0.15" />
        <text x="28" y="60" fill={C.fg}>"ok": true</text>
        <text x="78" y="60" fill={BAD}>,</text>
        <text x="18" y="78" fill={C.muted}>{'}'}</text>
      </g>
      <rect x="128" y="34" width="62" height="34" rx="6" fill={BAD} />
      <g fill={C.paper} font-family={MONO} font-size="8.5" font-weight="700" text-anchor="middle">
        <text x="159" y="48">line 3</text>
        <text x="159" y="61">col 13</text>
      </g>
    </svg>
  );
}
