/**
 * Card pictures for the regex tester, the hex viewer and the SQL INSERT
 * generator. Kept beside tool-previews rather than in it; TOOL_PREVIEWS there
 * maps the keys to these.
 *
 * Same rules as tool-previews: inline SVG, colours only from tokens.
 */
import type { JSX } from 'solid-js';

const C = {
  accent: 'var(--zen-color-primary)',
  accentSoft: 'var(--zen-color-primary-soft)',
  muted: 'var(--zen-color-muted-fg)',
  border: 'var(--zen-color-border)',
  fg: 'var(--zen-color-foreground)',
  paper: 'var(--zen-color-background)',
};

const mono = 'ui-monospace, monospace';

function Frame(props: { children: JSX.Element }) {
  return (
    <svg viewBox="0 0 200 104" width="100%" height="100%" role="img" aria-hidden="true">
      {props.children}
    </svg>
  );
}

/** A pattern on top, and a line of text with its two matches lit. */
export function RegexTesterPreview() {
  const words: [string, number, boolean][] = [
    ['call', 24, false],
    ['555', 52, true],
    ['or', 80, false],
    ['0199', 100, true],
    ['today', 134, false],
  ];
  return (
    <Frame>
      <rect x="20" y="14" width="160" height="26" rx="6" fill={C.paper} stroke={C.accent} stroke-width="2" />
      <text x="100" y="32" fill={C.accent} font-size="13" font-weight="700" font-family={mono} text-anchor="middle">
        /\d+/g
      </text>
      <rect x="20" y="52" width="160" height="38" rx="6" fill={C.paper} stroke={C.border} stroke-width="2" />
      {words.map(([w, x, hit]) => (
        <g>
          {hit && <rect x={x - 3} y="62" width={w.length * 7 + 6} height="18" rx="3" fill={C.accentSoft} stroke={C.accent} stroke-width="1.5" />}
          <text x={x} y="75" fill={hit ? C.accent : C.muted} font-size="11" font-weight="700" font-family={mono}>
            {w}
          </text>
        </g>
      ))}
    </Frame>
  );
}

/** Offsets, hex pairs and the ASCII column, with one byte selected. */
export function HexViewerPreview() {
  const rows: [string, string[], string][] = [
    ['0000', ['89', '50', '4e', '47', '0d', '0a'], '.PNG..'],
    ['0010', ['00', '00', '00', '0d', '49', '48'], '....IH'],
    ['0020', ['44', '52', '00', '00', '01', '2c'], 'DR...,'],
  ];
  return (
    <Frame>
      <rect x="10" y="12" width="180" height="80" rx="6" fill={C.paper} stroke={C.border} stroke-width="2" />
      {rows.map(([offset, bytes, ascii], r) => (
        <g transform={`translate(0 ${34 + r * 22})`} font-family={mono} font-size="10" font-weight="700">
          <text x="18" y="0" fill={C.muted}>
            {offset}
          </text>
          {bytes.map((b, i) => (
            <g>
              {r === 0 && i === 1 && <rect x={52 + i * 17} y="-11" width="16" height="15" rx="3" fill={C.accentSoft} stroke={C.accent} stroke-width="1.5" />}
              <text x={54 + i * 17} y="0" fill={r === 0 && i === 1 ? C.accent : C.fg}>
                {b}
              </text>
            </g>
          ))}
          <text x="160" y="0" fill={C.muted} text-anchor="middle">
            {ascii}
          </text>
        </g>
      ))}
    </Frame>
  );
}

/** A small table becoming an INSERT statement. */
export function SqlInsertGeneratorPreview() {
  return (
    <Frame>
      <g transform="translate(12 22)">
        <rect x="0" y="0" width="62" height="60" rx="5" fill={C.paper} stroke={C.border} stroke-width="2" />
        <rect x="1" y="1" width="60" height="16" rx="4" fill={C.accentSoft} />
        <path d="M0 18 h62 M0 32 h62 M0 46 h62 M24 0 v60" stroke={C.border} stroke-width="1.5" />
        <g font-family={mono} font-size="8" font-weight="700">
          <text x="6" y="12" fill={C.accent}>id</text>
          <text x="29" y="12" fill={C.accent}>name</text>
          <text x="8" y="28" fill={C.fg}>1</text>
          <text x="29" y="28" fill={C.fg}>Ann</text>
          <text x="8" y="42" fill={C.fg}>2</text>
          <text x="29" y="42" fill={C.fg}>Bo</text>
        </g>
      </g>
      <g stroke={C.accent} stroke-width="3" stroke-linecap="round" stroke-linejoin="round" fill="none">
        <path d="M82 52 h14" />
        <path d="M92 47 l5 5 l-5 5" />
      </g>
      <g transform="translate(104 22)">
        <rect x="0" y="0" width="86" height="60" rx="5" fill={C.paper} stroke={C.border} stroke-width="2" />
        <g font-family={mono} font-size="7.5" font-weight="700">
          <text x="6" y="14" fill={C.accent}>INSERT INTO</text>
          <text x="6" y="26" fill={C.fg}>people VALUES</text>
          <text x="6" y="38" fill={C.muted}>(1, 'Ann'),</text>
          <text x="6" y="50" fill={C.muted}>(2, 'Bo');</text>
        </g>
      </g>
    </Frame>
  );
}
