import { C, VIEWBOX } from './kit';

/** Rows of a table, two of them the same and marked. */
export function Preview() {
  const rows = [0, 1, 2, 3, 4];
  const dup = (i: number) => i === 1 || i === 3;
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <rect x="22" y="8" width="156" height="88" rx="6" fill={C.paper} stroke={C.border} stroke-width="2" />
      {rows.map((i) => (
        <g>
          <rect x="30" y={16 + i * 16} width="140" height="12" rx="3" fill={dup(i) ? C.accentSoft : 'none'} stroke={dup(i) ? C.accent : 'none'} stroke-width="1.5" />
          <rect x="36" y={20 + i * 16} width="34" height="4" rx="2" fill={dup(i) ? C.accent : C.muted} opacity={dup(i) ? 1 : 0.6} />
          <rect x="78" y={20 + i * 16} width={dup(i) ? 50 : 30 + i * 6} height="4" rx="2" fill={dup(i) ? C.accent : C.muted} opacity={dup(i) ? 1 : 0.6} />
        </g>
      ))}
      <text x="160" y="57" font-size="11" font-weight="700" text-anchor="middle" fill={C.accent}>×2</text>
    </svg>
  );
}
