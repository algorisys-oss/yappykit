import { C, MONO, VIEWBOX } from './kit';

/** A phone keypad with one key pressed, and its two tones. */
export function Preview() {
  const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '*', '0', '#'];
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      {keys.map((k, i) => {
        const on = k === '5';
        const x = 16 + (i % 3) * 24;
        const y = 8 + Math.floor(i / 3) * 23;
        return (
          <g>
            <rect x={x} y={y} width="20" height="19" rx="3" fill={on ? C.accent : C.paper} stroke={on ? C.accent : C.border} />
            <text x={x + 10} y={y + 13} text-anchor="middle" font-family={MONO} font-size="10" fill={on ? C.paper : C.fg}>
              {k}
            </text>
          </g>
        );
      })}
      <text x="140" y="44" text-anchor="middle" font-family={MONO} font-size="12" font-weight="700" fill={C.fg}>
        770 Hz
      </text>
      <text x="140" y="60" text-anchor="middle" font-family={MONO} font-size="10" fill={C.muted}>
        +
      </text>
      <text x="140" y="76" text-anchor="middle" font-family={MONO} font-size="12" font-weight="700" fill={C.fg}>
        1336 Hz
      </text>
    </svg>
  );
}
