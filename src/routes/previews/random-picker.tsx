import { C, VIEWBOX } from './kit';

const NAMES = ['Ana', 'Ben', 'Chidi', 'Dara', 'Elif'];

/** A list with one entry picked out. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <rect x="40" y="8" width="120" height="88" rx="6" fill={C.paper} stroke={C.border} stroke-width="2" />
      {NAMES.map((n, i) => (
        <>
          {i === 2 && <rect x="48" y={14 + i * 16} width="104" height="15" rx="3" fill={C.accentSoft} stroke={C.accent} stroke-width="1.5" />}
          <text x="58" y={25 + i * 16} font-size="10" font-weight={i === 2 ? '700' : '400'} fill={i === 2 ? C.fg : C.muted}>
            {n}
          </text>
        </>
      ))}
      <path d="M140 47 l5 5 l9 -10" stroke={C.accent} stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round" />
    </svg>
  );
}
