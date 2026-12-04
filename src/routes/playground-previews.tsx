/**
 * Card pictures for the code playgrounds and HTML to PDF. Kept beside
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
  fg: 'var(--zen-color-foreground)',
  paper: 'var(--zen-color-background)',
};

const mono = 'ui-monospace, monospace';

/** The code on the left, and the sealed frame it runs in on the right. */
export function HtmlPlaygroundPreview() {
  return (
    <svg viewBox="0 0 200 104" width="100%" height="100%" role="img" aria-hidden="true">
      <rect x="12" y="14" width="78" height="76" rx="5" fill={C.paper} stroke={C.border} stroke-width="2" />
      <g font-family={mono} font-size="9" font-weight="700">
        <text x="19" y="32" fill={C.accent}>&lt;h1&gt;</text>
        <text x="19" y="48" fill={C.muted}>h1{'{'}</text>
        <text x="27" y="60" fill={C.muted}>color</text>
        <text x="19" y="72" fill={C.muted}>{'}'}</text>
        <text x="19" y="84" fill={C.accent}>JS</text>
      </g>
      <g stroke={C.accent} stroke-width="3" stroke-linecap="round" stroke-linejoin="round" fill="none">
        <path d="M98 52 h16" />
        <path d="M108 46 l6 6 l-6 6" />
      </g>
      {/* A browser window with a lock on its bar: the sandbox */}
      <rect x="122" y="14" width="66" height="76" rx="5" fill={C.paper} stroke={C.accent} stroke-width="2" />
      <path d="M122 28 h66" stroke={C.accent} stroke-width="2" />
      <g fill={C.accent}>
        <rect x="129" y="20" width="9" height="6" rx="1.5" />
        <path d="M131 20 v-2 a2.5 2.5 0 0 1 5 0 v2" fill="none" stroke={C.accent} stroke-width="1.5" />
      </g>
      <rect x="130" y="38" width="38" height="8" rx="4" fill={C.accent} />
      <g fill={C.muted} opacity="0.55">
        <rect x="130" y="54" width="50" height="4" rx="2" />
        <rect x="130" y="62" width="50" height="4" rx="2" />
        <rect x="130" y="70" width="32" height="4" rx="2" />
      </g>
    </svg>
  );
}

/** A line of code and what the console printed for it. */
export function JavascriptPlaygroundPreview() {
  return (
    <svg viewBox="0 0 200 104" width="100%" height="100%" role="img" aria-hidden="true">
      <rect x="14" y="14" width="172" height="34" rx="5" fill={C.paper} stroke={C.border} stroke-width="2" />
      <text x="24" y="36" font-family={mono} font-size="10" font-weight="700" fill={C.fg}>
        <tspan fill={C.accent}>console</tspan>.log([1,2].map(n=&gt;n*2))
      </text>
      <rect x="14" y="56" width="172" height="34" rx="5" fill={C.accentSoft} stroke={C.accent} stroke-width="2" />
      <g font-family={mono} font-size="10" font-weight="700">
        <text x="24" y="78" fill={C.accent}>›</text>
        <text x="36" y="78" fill={C.fg}>[2, 4]</text>
      </g>
      {/* No network: a crossed-out signal in the console's corner */}
      <g transform="translate(168 73)" stroke={C.muted} stroke-width="2" fill="none" stroke-linecap="round">
        <path d="M-6 2 a8 8 0 0 1 12 0" />
        <path d="M-3 5 a4 4 0 0 1 6 0" />
        <path d="M-7 -6 L7 8" stroke={C.accent} />
      </g>
    </svg>
  );
}

/** HTML on the left, a printed page on the right. */
export function HtmlToPdfPreview() {
  return (
    <svg viewBox="0 0 200 104" width="100%" height="100%" role="img" aria-hidden="true">
      <rect x="14" y="14" width="66" height="76" rx="5" fill={C.paper} stroke={C.border} stroke-width="2" />
      <g font-family={mono} font-size="9" font-weight="700">
        <text x="21" y="32" fill={C.accent}>&lt;h1&gt;</text>
        <text x="21" y="48" fill={C.muted}>&lt;p&gt;</text>
        <text x="21" y="64" fill={C.muted}>&lt;table&gt;</text>
        <text x="21" y="80" fill={C.accent}>@page</text>
      </g>
      <g stroke={C.accent} stroke-width="3" stroke-linecap="round" stroke-linejoin="round" fill="none">
        <path d="M90 51 h24" />
        <path d="M107 44 l7 7 l-7 7" />
      </g>
      <path
        d="M126 14 h32 l16 16 v56 a4 4 0 0 1 -4 4 h-44 a4 4 0 0 1 -4 -4 V18 a4 4 0 0 1 4 -4 z"
        fill={C.paper}
        stroke={C.accent}
        stroke-width="2"
      />
      <path d="M158 14 v16 h16" fill="none" stroke={C.accent} stroke-width="2" />
      <rect x="134" y="38" width="26" height="7" rx="3.5" fill={C.accent} />
      <g fill={C.muted} opacity="0.6">
        <rect x="134" y="52" width="32" height="4" rx="2" />
        <rect x="134" y="60" width="32" height="4" rx="2" />
      </g>
      <g stroke={C.ok} stroke-width="1.5" fill="none">
        <rect x="134" y="68" width="32" height="12" rx="1" />
        <path d="M134 74 h32 M150 68 v12" />
      </g>
    </svg>
  );
}
