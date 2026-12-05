import { tokenize, type Kind, type LanguageId } from './tokenize';

/**
 * A picture of code, as SVG text. SVG first because it stays sharp at any
 * size and pastes into slides and docs as vectors; the PNG is this same SVG
 * rasterised (CodeImage). Every colour in it is the visitor's choice of theme
 * and ground, so none of them come from the site's palette.
 *
 * Columns are kept straight in any monospace font: each line is pinned to its
 * column count times one width with textLength, so a font a little narrower
 * or wider than the estimate spaces its letters rather than ragging the edge.
 */

export const THEMES = [
  {
    id: 'night', label: 'Night', bg: '#1e2230', fg: '#d8dee9', muted: '#6b7394',
    kinds: { keyword: '#c792ea', string: '#b5e08c', number: '#f2a272', comment: '#6b7394', function: '#82aaff', type: '#ffcb6b', property: '#89ddff', tag: '#f07178' },
  },
  {
    id: 'paper', label: 'Paper', bg: '#fbfaf7', fg: '#2e3138', muted: '#9097a3',
    kinds: { keyword: '#a0309c', string: '#3f8a3f', number: '#a35f00', comment: '#8a909c', function: '#2f62d6', type: '#9a6b00', property: '#0b7aa8', tag: '#c8433a' },
  },
  {
    id: 'ink', label: 'Ink', bg: '#0e0e10', fg: '#f4f4f5', muted: '#7d7d86',
    kinds: { keyword: '#ff7ab2', string: '#ffd479', number: '#d9c97c', comment: '#7d7d86', function: '#6bdfff', type: '#acf2e4', property: '#b281eb', tag: '#ff8170' },
  },
  {
    id: 'sand', label: 'Sand', bg: '#f4ecdc', fg: '#3d3326', muted: '#998a74',
    kinds: { keyword: '#a3413b', string: '#5b7a2e', number: '#b0661a', comment: '#998a74', function: '#2f6a8a', type: '#7d5aa0', property: '#2f6a8a', tag: '#a3413b' },
  },
] as const;

export type ThemeId = (typeof THEMES)[number]['id'];
export type CodeFrame = 'macos' | 'windows' | 'none';

export const PADDINGS = [
  { id: 'small', label: 'Tight', px: 24 },
  { id: 'medium', label: 'Comfortable', px: 48 },
  { id: 'large', label: 'Roomy', px: 80 },
] as const;
export type PaddingId = (typeof PADDINGS)[number]['id'];

export interface CodeImageOptions {
  language: LanguageId;
  theme: ThemeId;
  frame: CodeFrame;
  title: string;
  padding: PaddingId;
  /** Any CSS colour, or null for a transparent ground. */
  background: string | null;
  lineNumbers: boolean;
  shadow: boolean;
}

export const CODE_DEFAULTS: CodeImageOptions = {
  language: 'javascript',
  theme: 'night',
  frame: 'macos',
  title: '',
  padding: 'medium',
  background: '#8fa3c7',
  lineNumbers: true,
  shadow: true,
};

/**
 * Past these a picture of code stops being readable in a slide or a post,
 * and the PNG grows past what a browser will draw. They also keep the
 * tokenizer on the main thread well under a second.
 */
export const MAX_CODE_CHARS = 20_000;
export const MAX_CODE_LINES = 300;
export const MAX_CODE_COLUMNS = 200;

export function checkCode(code: string): string | null {
  if (!code.trim()) return 'Paste or type some code to make a picture of it.';
  if (code.length > MAX_CODE_CHARS)
    return `That is ${code.length.toLocaleString('en')} characters. A picture of code is for a snippet, so this tool stops at ${MAX_CODE_CHARS.toLocaleString('en')}. Pick the part that matters.`;
  const lines = code.split('\n');
  if (lines.length > MAX_CODE_LINES) return `That is ${lines.length} lines. A picture holds up to ${MAX_CODE_LINES} lines before the text is too small to read; pick the part that matters.`;
  const longest = Math.max(...lines.map((l) => expandTabs(l).length));
  if (longest > MAX_CODE_COLUMNS) return `The longest line is ${longest} characters. Break lines longer than ${MAX_CODE_COLUMNS} characters so the picture stays readable.`;
  return null;
}

const FONT_SIZE = 14;
const CHAR_W = FONT_SIZE * 0.6;
const LINE_H = FONT_SIZE * 1.5;
const INNER = 20;
const BAR = 36;
const MONO = "ui-monospace, SFMono-Regular, Menlo, Consolas, 'DejaVu Sans Mono', 'Liberation Mono', monospace";
const SANS = "system-ui, -apple-system, 'Segoe UI', Roboto, Arial, sans-serif";
const LIGHTS = ['#ff5f57', '#febc2e', '#28c840'];

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const num = (n: number) => String(+n.toFixed(2));

function expandTabs(line: string): string {
  let out = '';
  for (const ch of line) out += ch === '\t' ? ' '.repeat(4 - (out.length % 4)) : ch;
  return out;
}

export function codeSvg(code: string, o: CodeImageOptions): string {
  const theme = THEMES.find((t) => t.id === o.theme) ?? THEMES[0];
  const pad = PADDINGS.find((p) => p.id === o.padding)?.px ?? 48;
  // Tabs are expanded before tokenizing so a tab inside a string still lines up.
  const source = code.replace(/\r\n?/g, '\n').split('\n').map(expandTabs).join('\n');
  const lines = tokenize(source, o.language);
  const cols = Math.max(1, ...lines.map((l) => l.reduce((n, t) => n + t.text.length, 0)));
  const digits = String(lines.length).length;
  const gutter = o.lineNumbers ? (digits + 2) * CHAR_W : 0;
  const bar = o.frame === 'none' ? 0 : BAR;
  const winW = cols * CHAR_W + gutter + 2 * INNER;
  const winH = bar + lines.length * LINE_H + 2 * INNER;
  const width = Math.ceil(winW + 2 * pad);
  const height = Math.ceil(winH + 2 * pad);
  const codeX = pad + INNER + gutter;
  const top = pad + bar + INNER;
  const baseline = (LINE_H + FONT_SIZE * 0.7) / 2;

  const parts: string[] = [];
  parts.push(`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">`);
  if (o.shadow)
    parts.push('<defs><filter id="shadow" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="0" dy="10" stdDeviation="14" flood-color="#000000" flood-opacity="0.35"/></filter></defs>');
  if (o.background) parts.push(`<rect width="100%" height="100%" fill="${esc(o.background)}"/>`);
  parts.push(`<rect x="${pad}" y="${pad}" width="${num(winW)}" height="${num(winH)}" rx="10" fill="${theme.bg}"${o.shadow ? ' filter="url(#shadow)"' : ''}/>`);

  if (o.frame === 'macos') {
    LIGHTS.forEach((c, i) => parts.push(`<circle cx="${pad + 20 + 20 * i}" cy="${pad + BAR / 2}" r="6" fill="${c}"/>`));
  } else if (o.frame === 'windows') {
    const cy = pad + BAR / 2;
    const right = pad + winW;
    const g = 5;
    const stroke = `stroke="${theme.muted}" stroke-width="1.2" fill="none" stroke-linecap="round"`;
    const c = (i: number) => right - 46 * i - 23;
    parts.push(`<path d="M${num(c(0) - g)} ${cy - g}L${num(c(0) + g)} ${cy + g}M${num(c(0) + g)} ${cy - g}L${num(c(0) - g)} ${cy + g}" ${stroke}/>`);
    parts.push(`<rect x="${num(c(1) - g)}" y="${cy - g}" width="${2 * g}" height="${2 * g}" ${stroke}/>`);
    parts.push(`<path d="M${num(c(2) - g)} ${cy}L${num(c(2) + g)} ${cy}" ${stroke}/>`);
  }
  if (o.frame !== 'none' && o.title.trim()) {
    const centred = o.frame === 'macos';
    const x = centred ? pad + winW / 2 : pad + INNER;
    parts.push(
      `<text x="${num(x)}" y="${pad + BAR / 2 + 4.5}" font-family="${SANS}" font-size="13" fill="${theme.muted}"${centred ? ' text-anchor="middle"' : ''}>${esc(o.title.trim())}</text>`,
    );
  }

  lines.forEach((tokens, i) => {
    const y = num(top + i * LINE_H + baseline);
    if (o.lineNumbers)
      parts.push(`<text x="${num(pad + INNER + digits * CHAR_W)}" y="${y}" font-family="${MONO}" font-size="${FONT_SIZE}" fill="${theme.muted}" text-anchor="end">${i + 1}</text>`);
    const length = tokens.reduce((n, t) => n + t.text.length, 0);
    if (length === 0) return;
    const spans = tokens
      .map((t) => `<tspan fill="${t.kind === 'plain' ? theme.fg : theme.kinds[t.kind as Exclude<Kind, 'plain'>]}">${esc(t.text)}</tspan>`)
      .join('');
    parts.push(
      `<text x="${num(codeX)}" y="${y}" font-family="${MONO}" font-size="${FONT_SIZE}" xml:space="preserve" textLength="${num(length * CHAR_W)}" lengthAdjust="spacing">${spans}</text>`,
    );
  });
  parts.push('</svg>');
  return parts.join('');
}
