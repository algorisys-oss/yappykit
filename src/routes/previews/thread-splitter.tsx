import { C, MONO, VIEWBOX } from './kit';

/** One long block of text, and the same text as three numbered posts. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <rect x="8" y="10" width="70" height="84" rx="6" fill={C.paper} stroke={C.border} stroke-width="2" />
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <rect x="16" y={20 + i * 11} width={i % 2 ? 42 : 54} height="5" rx="2.5" fill={C.border} />
      ))}
      <g stroke={C.accent} stroke-width="3" stroke-linecap="round" stroke-linejoin="round" fill="none">
        <path d="M84 52 h12" />
        <path d="M92 47 l5 5 l-5 5" />
      </g>
      {[0, 1, 2].map((i) => (
        <>
          <rect x="104" y={10 + i * 29} width="88" height="24" rx="5" fill={C.paper} stroke={C.accent} stroke-width="2" />
          <rect x="111" y={19 + i * 29} width="44" height="5" rx="2.5" fill={C.fg} />
          <text x="185" y={25 + i * 29} fill={C.accent} font-size="8" font-weight="700" font-family={MONO} text-anchor="end">
            {`${i + 1}/3`}
          </text>
        </>
      ))}
    </svg>
  );
}
