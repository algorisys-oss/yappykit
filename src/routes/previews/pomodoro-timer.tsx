import { C, VIEWBOX } from './kit';

/** A cycle of four focus rounds with short breaks between and a long break at the end. */
export function Preview() {
  const blocks: [number, boolean][] = [
    [25, true],
    [5, false],
    [25, true],
    [5, false],
    [25, true],
    [5, false],
    [25, true],
    [15, false],
  ];
  let x = 12;
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <circle cx="100" cy="28" r="14" fill={C.accent} />
      <path d="M100 14 C96 8 92 9 90 11 M100 14 C104 8 108 9 110 11" fill="none" stroke={C.muted} stroke-width="2" stroke-linecap="round" />
      {blocks.map(([len, focus]) => {
        const w = len * 1.13;
        const at = x;
        x += w + 2;
        return (
          <rect
            x={at}
            y={focus ? 56 : 64}
            width={w}
            height={focus ? 28 : 20}
            rx="3"
            fill={focus ? C.accentSoft : C.paper}
            stroke={focus ? C.accent : C.border}
            stroke-width="1.5"
          />
        );
      })}
    </svg>
  );
}
