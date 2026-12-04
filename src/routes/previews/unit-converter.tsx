import { For } from 'solid-js';
import { C, MONO, VIEWBOX } from './kit';

const PAIRS = [
  ['1 mi', '1.609 km'],
  ['1 lb', '453.6 g'],
  ['0 °C', '32 °F'],
  ['1 GB', '0.931 GiB'],
] as const;

/** Four kinds of unit on one card: length, weight, temperature and data size. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <For each={PAIRS}>
        {(p, i) => (
          <g transform={`translate(${10 + (i() % 2) * 92} ${12 + Math.floor(i() / 2) * 42})`}>
            <rect x="0" y="0" width="88" height="36" rx="6" fill={C.paper} stroke={i() === 0 ? C.accent : C.border} stroke-width="2" />
            <text x="44" y="15" text-anchor="middle" font-family={MONO} font-size="9" font-weight="700" fill={C.muted}>
              {p[0]}
            </text>
            <text x="44" y="29" text-anchor="middle" font-family={MONO} font-size="11" font-weight="700" fill={i() === 0 ? C.accent : C.fg}>
              {p[1]}
            </text>
          </g>
        )}
      </For>
    </svg>
  );
}
