import { C, VIEWBOX } from './kit';

/** Lines of text with the start of each word in bold. */
export function Preview() {
  const rows = [
    [['Rea', 'ding'], ['wi', 'th'], ['bo', 'ld']],
    [['sta', 'rts'], ['gui', 'des'], ['th', 'e']],
    [['ey', 'e'], ['alo', 'ng'], ['li', 'nes']],
  ];
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <rect x="24" y="14" width="152" height="76" rx="5" fill={C.paper} stroke={C.border} stroke-width="2" />
      {rows.map((row, r) => (
        <text x="36" y={40 + r * 20} font-size="14" fill={C.muted} font-family="system-ui, sans-serif">
          {row.map(([b, rest]) => (
            <>
              <tspan font-weight="800" fill={C.fg}>{b}</tspan>
              <tspan>{rest} </tspan>
            </>
          ))}
        </text>
      ))}
    </svg>
  );
}
