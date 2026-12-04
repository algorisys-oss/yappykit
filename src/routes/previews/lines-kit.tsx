import { For } from 'solid-js';
import { C, MONO, VIEWBOX } from './kit';

/**
 * The card picture the line tools share: a short list going in, an arrow, the
 * list coming out. Lines the tool touched are drawn in the accent colour, so
 * each card shows what its own tool does to the same kind of list.
 */

export type OutLine = string | { t: string; hi: true };

function Column(props: { x: number; lines: readonly OutLine[] }) {
  return (
    <g transform={`translate(${props.x} 12)`}>
      <rect x="0" y="0" width="80" height="80" rx="6" fill={C.paper} stroke={C.border} stroke-width="2" />
      <For each={props.lines}>
        {(l, i) => {
          const hi = typeof l !== 'string';
          return (
            <>
              {hi && <rect x="5" y={9 + i() * 13} width="70" height="11" rx="2" fill={C.accentSoft} />}
              <text
                x="9"
                y={18 + i() * 13}
                fill={hi ? C.accent : C.fg}
                font-size="8"
                font-weight={hi ? '700' : '400'}
                font-family={MONO}
                style={{ 'white-space': 'pre' }}
              >
                {hi ? l.t : l}
              </text>
            </>
          );
        }}
      </For>
    </g>
  );
}

export function LinesPreview(props: { before: readonly string[]; after: readonly OutLine[] }) {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <Column x={10} lines={props.before} />
      <g stroke={C.accent} stroke-width="3" stroke-linecap="round" stroke-linejoin="round" fill="none">
        <path d="M95 52 h12" />
        <path d="M102 47 l5 5 l-5 5" />
      </g>
      <Column x={110} lines={props.after} />
    </svg>
  );
}
