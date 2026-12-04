import { C, MONO, VIEWBOX } from './kit';

const A = ['1A', '45', 'DF', 'A3', '9F', '42'];
const B = ['1A', '45', 'DF', 'A3', '7C', '42'];

/** Two files' bytes side by side, the first differing one marked. */
export function Preview() {
  const row = (bytes: string[], y: number) =>
    bytes.map((b, i) => (
      <>
        <rect
          x={12 + i * 30}
          y={y}
          width="26"
          height="22"
          rx="4"
          fill={i === 4 ? C.accentSoft : C.paper}
          stroke={i === 4 ? C.accent : C.border}
          stroke-width="2"
        />
        <text x={25 + i * 30} y={y + 15} font-family={MONO} font-size="9" font-weight="700" fill={i === 4 ? C.accent : C.fg} text-anchor="middle">
          {b}
        </text>
      </>
    ));
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      {row(A, 14)}
      {row(B, 50)}
      <path d="M137 40 v6" stroke={C.accent} stroke-width="2" stroke-linecap="round" />
      <path d="M137 76 v10 M131 86 h12" stroke={C.accent} stroke-width="2" stroke-linecap="round" />
    </svg>
  );
}
