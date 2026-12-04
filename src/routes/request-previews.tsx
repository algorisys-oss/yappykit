/**
 * Card pictures for the request tools. Kept beside tool-previews rather than
 * in it; TOOL_PREVIEWS there maps the keys to these.
 *
 * Same rules as tool-previews: inline SVG, colours only from tokens.
 */

const C = {
  accent: 'var(--zen-color-primary)',
  accentSoft: 'var(--zen-color-primary-soft)',
  muted: 'var(--zen-color-muted-fg)',
  border: 'var(--zen-color-border)',
  ok: 'var(--zen-color-success)',
  fg: 'var(--zen-color-foreground)',
  paper: 'var(--zen-color-background)',
};

const mono = 'ui-monospace, monospace';

/** A card of code lines under a title, for the two code-writing tools. */
function codeCard(x: number, y: number, w: number, title: string, lines: string[], accent: boolean) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect x="0" y="0" width={w} height="68" rx="6" fill={C.paper} stroke={accent ? C.accent : C.border} stroke-width="2" />
      <text x="8" y="14" fill={C.muted} font-size="7" font-weight="700">
        {title}
      </text>
      {lines.map((l, i) => (
        <text x="8" y={30 + i * 12} fill={accent && i === 0 ? C.accent : C.fg} font-size="8" font-weight="700" font-family={mono}>
          {l}
        </text>
      ))}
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

/** One form, written out as code. */
export function RequestCodeGeneratorPreview() {
  return (
    <svg viewBox="0 0 200 104" width="100%" height="100%" role="img" aria-hidden="true">
      <g transform="translate(8 18)">
        <rect x="0" y="0" width="80" height="68" rx="6" fill={C.paper} stroke={C.border} stroke-width="2" />
        <rect x="8" y="10" width="22" height="12" rx="3" fill={C.accentSoft} />
        <text x="19" y="19" fill={C.accent} font-size="7" font-weight="700" text-anchor="middle">
          POST
        </text>
        <rect x="34" y="10" width="38" height="12" rx="3" fill="none" stroke={C.border} stroke-width="1.5" />
        <rect x="8" y="28" width="64" height="10" rx="3" fill="none" stroke={C.border} stroke-width="1.5" />
        <rect x="8" y="44" width="64" height="16" rx="3" fill="none" stroke={C.border} stroke-width="1.5" />
      </g>
      {arrow()}
      {codeCard(112, 18, 80, 'PYTHON · GO · JS', ['fetch(url,', '  method:', '  body:'], true)}
    </svg>
  );
}

/** A curl command in, the same request as fetch out. */
export function CurlConverterPreview() {
  return (
    <svg viewBox="0 0 200 104" width="100%" height="100%" role="img" aria-hidden="true">
      {codeCard(8, 18, 80, 'CURL', ['curl -H', "  'Accept:", '  -d name'], false)}
      {arrow()}
      {codeCard(112, 18, 80, 'FETCH', ['fetch(url,', '  headers:', '  body:'], true)}
    </svg>
  );
}

/** A request out, a 200 back. */
export function HttpClientPreview() {
  return (
    <svg viewBox="0 0 200 104" width="100%" height="100%" role="img" aria-hidden="true">
      <g transform="translate(14 14)">
        <rect x="0" y="0" width="172" height="24" rx="6" fill={C.paper} stroke={C.border} stroke-width="2" />
        <text x="10" y="16" fill={C.accent} font-size="8" font-weight="700" font-family={mono}>
          GET
        </text>
        <text x="32" y="16" fill={C.fg} font-size="8" font-family={mono}>
          /api/items
        </text>
        <rect x="130" y="5" width="36" height="14" rx="4" fill={C.accent} />
        <text x="148" y="15" fill={C.paper} font-size="7" font-weight="700" text-anchor="middle">
          SEND
        </text>
      </g>
      <g transform="translate(14 46)">
        <rect x="0" y="0" width="172" height="46" rx="6" fill={C.paper} stroke={C.border} stroke-width="2" />
        <circle cx="12" cy="13" r="4" fill={C.ok} />
        <text x="22" y="16" fill={C.fg} font-size="8" font-weight="700" font-family={mono}>
          200 OK
        </text>
        <text x="164" y="16" fill={C.muted} font-size="7" text-anchor="end">
          84 ms
        </text>
        <text x="10" y="34" fill={C.muted} font-size="8" font-family={mono}>
          {'[{ "id": 1, "name": … }]'}
        </text>
      </g>
    </svg>
  );
}
