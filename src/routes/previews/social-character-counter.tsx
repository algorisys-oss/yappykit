import { C, MONO, VIEWBOX } from './kit';

/** One post measured against several networks' limits at once; one runs over. */
export function Preview() {
  const rows: [string, number, boolean][] = [
    ['X', 1, true],
    ['Bluesky', 0.93, false],
    ['Threads', 0.56, false],
    ['Mastodon', 0.56, false],
  ];
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <rect x="8" y="8" width="184" height="88" rx="6" fill={C.paper} stroke={C.border} stroke-width="2" />
      {rows.map(([name, share, over], i) => (
        <>
          <text x="18" y={29 + i * 19} fill={C.fg} font-size="9" font-family={MONO}>
            {name}
          </text>
          <rect x="74" y={22 + i * 19} width="106" height="8" rx="4" fill={C.border} />
          <rect x="74" y={22 + i * 19} width={106 * share} height="8" rx="4" fill={over ? C.fg : C.accent} />
        </>
      ))}
    </svg>
  );
}
