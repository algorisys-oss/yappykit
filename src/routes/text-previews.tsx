import { For, type JSX } from 'solid-js';

/**
 * Card pictures for the developer text tools (case, slugs, ciphers, escapes,
 * whitespace, diffs). Kept beside tool-previews rather than in it;
 * TOOL_PREVIEWS there maps the keys to these.
 *
 * Same rules as tool-previews: inline SVG, colours only from tokens.
 */

const C = {
  accent: 'var(--zen-color-primary)',
  accentSoft: 'var(--zen-color-primary-soft)',
  muted: 'var(--zen-color-muted-fg)',
  border: 'var(--zen-color-border)',
  ok: 'var(--zen-color-success)',
  okSoft: 'var(--zen-color-success-soft)',
  bad: 'var(--zen-color-error)',
  badSoft: 'var(--zen-color-error-soft)',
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

function card(x: number, w: number, text: string, name: string, accent: boolean) {
  return (
    <g transform={`translate(${x} 22)`}>
      <rect x="0" y="0" width={w} height="60" rx="6" fill={C.paper} stroke={C.border} stroke-width="2" />
      <text x={w / 2} y="32" fill={accent ? C.accent : C.fg} font-size="10" font-weight="700" font-family={mono} text-anchor="middle">
        {text}
      </text>
      <text x={w / 2} y="50" fill={C.muted} font-size="8" font-weight="700" text-anchor="middle">
        {name}
      </text>
    </g>
  );
}

/** Text in, text out, one way: a single arrow. */
function transformPreview(input: string, output: string, caption: string) {
  return (
    <Frame>
      {card(8, 80, input, 'TEXT', false)}
      <g stroke={C.accent} stroke-width="3" stroke-linecap="round" stroke-linejoin="round" fill="none">
        <path d="M93 52 h14" />
        <path d="M103 47 l5 5 l-5 5" />
      </g>
      {card(112, 80, output, caption, true)}
    </Frame>
  );
}

/** Both ways, for the ciphers and codes that read back. */
function twoWayPreview(plain: string, coded: string, codedName: string) {
  return (
    <Frame>
      {card(12, 76, plain, 'TEXT', false)}
      <g stroke={C.accent} stroke-width="3" stroke-linecap="round" stroke-linejoin="round" fill="none">
        <path d="M93 44 h14" />
        <path d="M103 39 l5 5 l-5 5" />
        <path d="M107 62 h-14" />
        <path d="M97 57 l-5 5 l5 5" />
      </g>
      {card(112, 76, coded, codedName, true)}
    </Frame>
  );
}

export const SlugGeneratorPreview = () => transformPreview('Crème Brûlée', 'creme-brulee', 'SLUG');
export const Rot13Preview = () => twoWayPreview('Hello', 'Uryyb', 'ROT13');
export const MorseCodePreview = () => twoWayPreview('SOS', '... --- ...', 'MORSE');
export const RegexEscapePreview = () => transformPreview('a.b?(c)', 'a\\.b\\?\\(c\\)', 'PATTERN');
export const UnicodeInspectorPreview = () => transformPreview('é', 'U+00E9', 'C3 A9');
export const SqlInClausePreview = () => transformPreview('7 · 12 · 31', 'IN (7, 12, 31)', 'SQL');

/** One name, several glues. */
export function CaseConverterPreview() {
  const rows = ['userId', 'user_id', 'user-id', 'USER_ID'];
  return (
    <Frame>
      {card(8, 72, 'user id', 'TEXT', false)}
      <g stroke={C.accent} stroke-width="3" stroke-linecap="round" stroke-linejoin="round" fill="none">
        <path d="M86 52 h12" />
        <path d="M94 47 l5 5 l-5 5" />
      </g>
      <g transform="translate(106 12)">
        <rect x="0" y="0" width="86" height="80" rx="6" fill={C.paper} stroke={C.border} stroke-width="2" />
        <For each={rows}>
          {(r, i) => (
            <text x="10" y={20 + i() * 17} fill={i() === 0 ? C.accent : C.fg} font-size="10" font-weight="700" font-family={mono}>
              {r}
            </text>
          )}
        </For>
      </g>
    </Frame>
  );
}

/** A link losing its tracking tail. */
export function UrlCleanerPreview() {
  return (
    <Frame>
      <g transform="translate(12 18)" font-family={mono} font-size="9.5" font-weight="700">
        <rect x="0" y="0" width="176" height="26" rx="6" fill={C.paper} stroke={C.border} stroke-width="2" />
        <text x="9" y="17" fill={C.fg}>
          a.com/p
        </text>
        <text x="52" y="17" fill={C.bad}>
          ?utm_source=x
        </text>
        <path d="M52 13.5 h76" stroke={C.bad} stroke-width="1.6" />
        <rect x="0" y="42" width="176" height="26" rx="6" fill={C.paper} stroke={C.accent} stroke-width="2" />
        <text x="9" y="59" fill={C.accent}>
          a.com/p
        </text>
        <g transform="translate(160 55)">
          <circle r="8" fill={C.ok} />
          <path d="M-3.5 0 l2.5 2.5 l4.5 -5" stroke={C.paper} stroke-width="2.2" fill="none" stroke-linecap="round" />
        </g>
      </g>
    </Frame>
  );
}

/** A line of text with its spaces, a tab and the line end drawn in. */
export function WhitespaceVisualizerPreview() {
  return (
    <Frame>
      <rect x="14" y="18" width="172" height="68" rx="6" fill={C.paper} stroke={C.border} stroke-width="2" />
      <g font-family={mono} font-size="11" font-weight="700">
        <text x="24" y="42" fill={C.accent}>
          →
        </text>
        <text x="40" y="42" fill={C.fg}>
          if
        </text>
        <text x="55" y="42" fill={C.accent}>
          ·
        </text>
        <text x="63" y="42" fill={C.fg}>
          (x)
        </text>
        <text x="86" y="42" fill={C.accent}>
          ··
        </text>
        <text x="100" y="42" fill={C.accent}>
          ↵
        </text>
        <text x="24" y="68" fill={C.fg}>
          a
        </text>
        <rect x="34" y="57" width="40" height="15" rx="3" fill={C.badSoft} stroke={C.bad} stroke-width="1.5" />
        <text x="54" y="68" fill={C.bad} font-size="7.5" text-anchor="middle">
          U+200B
        </text>
        <text x="80" y="68" fill={C.fg}>
          b
        </text>
      </g>
    </Frame>
  );
}

/** Two versions, one line struck out and one added. */
export function DiffCheckerPreview() {
  const side = (x: number, changed: 'del' | 'add') => (
    <g transform={`translate(${x} 16)`}>
      <rect x="0" y="0" width="82" height="72" rx="6" fill={C.paper} stroke={C.border} stroke-width="2" />
      <rect x="8" y="12" width="66" height="7" rx="3.5" fill={C.fg} opacity="0.35" />
      <rect x="6" y="26" width="70" height="13" rx="3" fill={changed === 'del' ? C.badSoft : C.okSoft} />
      <rect
        x="10"
        y="29"
        width={changed === 'del' ? 44 : 58}
        height="7"
        rx="3.5"
        fill={changed === 'del' ? C.bad : C.ok}
      />
      <rect x="8" y="46" width="56" height="7" rx="3.5" fill={C.fg} opacity="0.35" />
      <rect x="8" y="58" width="40" height="7" rx="3.5" fill={C.fg} opacity="0.35" />
    </g>
  );
  return (
    <Frame>
      {side(12, 'del')}
      {side(106, 'add')}
    </Frame>
  );
}
