import { C, MONO, VIEWBOX } from './kit';

/** One moment written several standard ways, the ISO line picked out. */
export function Preview() {
  const lines = [
    ['2026-12-04T15:00:00+05:30', true],
    ['20261204T150000+0530', false],
    ['2026-W49-5', false],
    ['Fri, 04 Dec 2026 09:30 GMT', false],
  ] as const;
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      {lines.map(([text, on], i) => (
        <g transform={`translate(12 ${12 + i * 21})`}>
          <rect x="0" y="0" width="176" height="17" rx="4" fill={on ? C.accentSoft : C.paper} stroke={on ? C.accent : C.border} stroke-width="1.5" />
          <text x="8" y="12" font-family={MONO} font-size="9" font-weight={on ? 700 : 400} fill={on ? C.fg : C.muted}>
            {text}
          </text>
        </g>
      ))}
    </svg>
  );
}
