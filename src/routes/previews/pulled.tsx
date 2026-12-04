import { For } from 'solid-js';
import { C, MONO, VIEWBOX } from './kit';

/**
 * The extractors' card picture: a page of text with a few highlighted bits,
 * and those bits as a clean list. Shared by the four extract-* previews.
 */
export function pulledPreview(items: string[]) {
  // Grey bars stand for ordinary text; the accent pieces are what gets found.
  const lines = [
    [26, 14, 30],
    [18, 30, 18],
    [34, 12, 20],
    [14, 22, 30],
  ];
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <rect x="8" y="14" width="80" height="76" rx="6" fill={C.paper} stroke={C.border} stroke-width="2" />
      <For each={lines}>
        {(row, i) => {
          let x = 16;
          return (
            <For each={row}>
              {(w, j) => {
                const at = x;
                x += w + 3;
                return (
                  <rect
                    x={at}
                    y={26 + i() * 16}
                    width={w}
                    height="6"
                    rx="3"
                    fill={(i() + j()) % 3 === 1 && i() < 3 ? C.accent : C.border}
                  />
                );
              }}
            </For>
          );
        }}
      </For>
      <g stroke={C.accent} stroke-width="3" stroke-linecap="round" stroke-linejoin="round" fill="none">
        <path d="M94 52 h12" />
        <path d="M102 47 l5 5 l-5 5" />
      </g>
      <rect x="112" y="14" width="80" height="76" rx="6" fill={C.paper} stroke={C.accent} stroke-width="2" />
      <For each={items}>
        {(t, i) => (
          <text x="120" y={34 + i() * 18} fill={C.fg} font-size="9" font-weight="700" font-family={MONO}>
            {t}
          </text>
        )}
      </For>
    </svg>
  );
}
