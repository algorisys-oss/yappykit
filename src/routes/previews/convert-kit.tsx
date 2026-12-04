import { For } from 'solid-js';
import { C, MONO, VIEWBOX } from './kit';

/**
 * The card picture the unit converters share: one amount in a box, an arrow,
 * and the same amount in three other units at once, which is what each page
 * does with whatever the visitor types.
 */
export function ConvertPicture(props: { from: readonly [string, string]; to: readonly (readonly [string, string])[] }) {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <rect x="10" y="26" width="62" height="52" rx="6" fill={C.paper} stroke={C.border} stroke-width="2" />
      <text x="41" y="53" text-anchor="middle" font-family={MONO} font-size="16" font-weight="700" fill={C.fg}>
        {props.from[0]}
      </text>
      <text x="41" y="68" text-anchor="middle" font-size="8" font-weight="700" fill={C.muted}>
        {props.from[1]}
      </text>
      <path d="M78 52 h12 m-3.5 -3.5 l3.5 3.5 l-3.5 3.5" stroke={C.accent} stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round" />
      <rect x="96" y="14" width="94" height="76" rx="6" fill={C.paper} stroke={C.accent} stroke-width="2" />
      <For each={props.to}>
        {(row, i) => (
          <g transform={`translate(104 ${22 + i() * 22})`}>
            {i() === 0 && <rect x="-4" y="0" width="86" height="18" rx="3" fill={C.accentSoft} />}
            <text x="2" y="13" font-family={MONO} font-size="10" font-weight="700" fill={i() === 0 ? C.accent : C.fg}>
              {row[0]}
            </text>
            <text x="78" y="13" text-anchor="end" font-size="8" font-weight="700" fill={C.muted}>
              {row[1]}
            </text>
          </g>
        )}
      </For>
    </svg>
  );
}
