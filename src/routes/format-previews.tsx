/**
 * Card pictures for the code formatters, minifiers and checkers. Kept beside
 * tool-previews rather than in it; TOOL_PREVIEWS there maps the keys to these.
 *
 * Same rules as tool-previews: inline SVG, colours only from tokens.
 */

const C = {
  accent: 'var(--zen-color-primary)',
  accentSoft: 'var(--zen-color-primary-soft)',
  muted: 'var(--zen-color-muted-fg)',
  border: 'var(--zen-color-border)',
  ok: 'var(--zen-color-success)',
  bad: 'var(--zen-color-error)',
  fg: 'var(--zen-color-foreground)',
  paper: 'var(--zen-color-background)',
};

const mono = 'ui-monospace, monospace';

/** A line of code drawn as a bar: how far it is indented and how long it is, in bar units. */
type Bar = [indent: number, length: number];

function codeCard(x: number, label: string, bars: Bar[], accent: boolean) {
  return (
    <g transform={`translate(${x} 14)`}>
      <rect x="0" y="0" width="76" height="76" rx="6" fill={C.paper} stroke={C.border} stroke-width="2" />
      <text x="8" y="14" fill={C.muted} font-size="8" font-weight="700" font-family={mono}>
        {label}
      </text>
      <g fill={accent ? C.accent : C.fg} opacity={accent ? 1 : 0.45}>
        {bars.map(([indent, length], i) => (
          <rect x={8 + indent * 7} y={22 + i * 8} width={length * 6} height="4" rx="2" />
        ))}
      </g>
    </g>
  );
}

function arrow() {
  return (
    <g stroke={C.accent} stroke-width="3" stroke-linecap="round" stroke-linejoin="round" fill="none">
      <path d="M93 52 h14" />
      <path d="M103 47 l5 5 l-5 5" />
    </g>
  );
}

function badge(text: string, fill: string) {
  return (
    <g transform="translate(160 86)">
      <rect x="-26" y="-9" width="52" height="16" rx="8" fill={fill} />
      <text x="0" y="3" fill={C.paper} font-size="9" font-weight="700" text-anchor="middle">
        {text}
      </text>
    </g>
  );
}

const indented: Bar[] = [
  [0, 5],
  [1, 6],
  [1, 4],
  [2, 5],
  [1, 3],
  [0, 2],
];
const packed: Bar[] = [
  [0, 10],
  [0, 10],
  [0, 6],
];

/** Indented code in, a dense block out, with the bytes saved. */
function minifyPreview(label: string, saved: string) {
  return (
    <svg viewBox="0 0 200 104" width="100%" height="100%" role="img" aria-hidden="true">
      {codeCard(12, label, indented, false)}
      {arrow()}
      {codeCard(112, label, packed, true)}
      {badge(saved, C.accent)}
    </svg>
  );
}

/** A dense block in, indented code out. */
function formatPreview(label: string) {
  return (
    <svg viewBox="0 0 200 104" width="100%" height="100%" role="img" aria-hidden="true">
      {codeCard(12, label, packed, false)}
      {arrow()}
      {codeCard(112, label, indented, true)}
    </svg>
  );
}

/** One card of code with the broken line marked and where it is. */
function checkPreview(label: string, where: string) {
  return (
    <svg viewBox="0 0 200 104" width="100%" height="100%" role="img" aria-hidden="true">
      <g transform="translate(24 14)">
        <rect x="0" y="0" width="100" height="76" rx="6" fill={C.paper} stroke={C.border} stroke-width="2" />
        <text x="8" y="14" fill={C.muted} font-size="8" font-weight="700" font-family={mono}>
          {label}
        </text>
        <g fill={C.fg} opacity="0.45">
          <rect x="8" y="22" width="40" height="4" rx="2" />
          <rect x="15" y="38" width="44" height="4" rx="2" />
          <rect x="15" y="46" width="30" height="4" rx="2" />
          <rect x="8" y="54" width="24" height="4" rx="2" />
        </g>
        <rect x="4" y="27" width="92" height="10" rx="3" fill={C.bad} opacity="0.15" />
        <rect x="15" y="30" width="56" height="4" rx="2" fill={C.bad} />
      </g>
      <g transform="translate(132 34)">
        <rect x="0" y="0" width="56" height="26" rx="6" fill={C.bad} />
        <text x="28" y="17" fill={C.paper} font-size="10" font-weight="700" font-family={mono} text-anchor="middle">
          {where}
        </text>
      </g>
    </svg>
  );
}

export const CssMinifierPreview = () => minifyPreview('.css', '−18%');
export const HtmlMinifierPreview = () => minifyPreview('.html', '−16%');
export const SqlMinifierPreview = () => minifyPreview('.sql', '1 line');
export const HtmlFormatterPreview = () => formatPreview('.html');
export const SqlFormatterPreview = () => formatPreview('.sql');
export const XmlFormatterPreview = () => formatPreview('.xml');
export const YamlFormatterPreview = () => formatPreview('.yaml');
export const XmlValidatorPreview = () => checkPreview('.xml', 'line 2');
