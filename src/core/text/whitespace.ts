import { charName } from './unicode-inspect';

/**
 * Whitespace you can see: every space, tab, line ending and invisible
 * character in a text, named, plus the fixes people usually want.
 */

export type GlyphKind = 'text' | 'space' | 'tab' | 'lf' | 'crlf' | 'cr' | 'nbsp' | 'other-space' | 'invisible' | 'control';

export interface Glyph {
  kind: GlyphKind;
  text: string;
  /** For the rare kinds, what the character is, with its code point. */
  name?: string;
}

// Zero-width characters, the byte order mark, soft hyphen and the bidi
// controls: none draws anything, and the bidi ones can reorder what is shown.
const INVISIBLE = /[\u00ad\u180e\u200b-\u200f\u202a-\u202e\u2060-\u2064\u2066-\u2069\ufeff]/u;
const OTHER_SPACE = /[\u1680\u2000-\u200a\u2028\u2029\u202f\u205f\u3000\u0085\u000b\u000c]/u;

const label = (ch: string) => {
  const cp = ch.codePointAt(0)!;
  const code = `U+${cp.toString(16).toUpperCase().padStart(4, '0')}`;
  return `${charName(cp) ?? 'Unnamed character'} (${code})`;
};

function kindOf(ch: string): GlyphKind {
  if (ch === ' ') return 'space';
  if (ch === '\t') return 'tab';
  if (ch === '\n') return 'lf';
  if (ch === '\r') return 'cr';
  if (ch === '\u00a0') return 'nbsp';
  if (INVISIBLE.test(ch)) return 'invisible';
  if (OTHER_SPACE.test(ch)) return 'other-space';
  if (/\p{Cc}/u.test(ch)) return 'control';
  return 'text';
}

export function visualize(text: string): Glyph[] {
  const out: Glyph[] = [];
  const chars = [...text];
  for (let i = 0; i < chars.length; i++) {
    const ch = chars[i]!;
    let kind = kindOf(ch);
    if (kind === 'cr' && chars[i + 1] === '\n') {
      out.push({ kind: 'crlf', text: '\r\n' });
      i++;
      continue;
    }
    if (kind === 'text') {
      const last = out[out.length - 1];
      if (last?.kind === 'text') last.text += ch;
      else out.push({ kind, text: ch });
      continue;
    }
    const g: Glyph = { kind, text: ch };
    if (kind === 'nbsp' || kind === 'invisible' || kind === 'other-space' || kind === 'control') g.name = label(ch);
    out.push(g);
  }
  return out;
}

export interface WhitespaceSummary {
  spaces: number;
  tabs: number;
  lineBreaks: { lf: number; crlf: number; cr: number };
  nbsp: number;
  otherSpaces: number;
  invisible: number;
  control: number;
  /** 1-based numbers of lines ending in spaces or tabs. */
  trailingLines: number[];
  /** 1-based numbers of lines indented with both tabs and spaces. */
  mixedIndentLines: number[];
}

export function summarize(text: string): WhitespaceSummary {
  const s: WhitespaceSummary = {
    spaces: 0, tabs: 0, lineBreaks: { lf: 0, crlf: 0, cr: 0 }, nbsp: 0, otherSpaces: 0, invisible: 0,
    control: 0, trailingLines: [], mixedIndentLines: [],
  };
  for (const g of visualize(text)) {
    if (g.kind === 'space') s.spaces++;
    else if (g.kind === 'tab') s.tabs++;
    else if (g.kind === 'lf' || g.kind === 'crlf' || g.kind === 'cr') s.lineBreaks[g.kind]++;
    else if (g.kind === 'nbsp') s.nbsp++;
    else if (g.kind === 'other-space') s.otherSpaces++;
    else if (g.kind === 'invisible') s.invisible++;
    else if (g.kind === 'control') s.control++;
  }
  text.split(/\r\n|\n|\r/).forEach((line, i) => {
    if (/[ \t]$/.test(line)) s.trailingLines.push(i + 1);
    const indent = line.match(/^[ \t]*/)![0];
    if (indent.includes(' ') && indent.includes('\t')) s.mixedIndentLines.push(i + 1);
  });
  return s;
}

export interface CleanOptions {
  /** Turn no-break and other odd spaces into plain spaces. */
  nbsp?: boolean;
  /** Remove zero-width characters, the byte order mark, soft hyphens and bidi controls. */
  invisible?: boolean;
  /** Remove spaces and tabs at the end of each line. */
  trailing?: boolean;
  lineEndings?: 'lf' | 'crlf' | null;
}

export function cleanWhitespace(text: string, opts: CleanOptions): string {
  let s = text;
  if (opts.nbsp) s = s.replace(/[\u00a0\u1680\u2000-\u200a\u202f\u205f\u3000]/gu, ' ');
  if (opts.invisible) {
    // A joiner between two emoji is what makes 👨\u200d👩\u200d👧 one family rather than three people.
    s = s.replace(new RegExp(INVISIBLE.source, 'gu'), (ch, at: number, all: string) =>
      ch === '\u200d' && /\p{Extended_Pictographic}\ufe0f?$/u.test(all.slice(0, at)) &&
      /^\p{Extended_Pictographic}/u.test(all.slice(at + 1))
        ? ch
        : '',
    );
  }
  if (opts.trailing) s = s.replace(/[ \t]+(?=\r\n|\n|\r|$)/g, '');
  if (opts.lineEndings === 'lf') s = s.replace(/\r\n?/g, '\n');
  if (opts.lineEndings === 'crlf') s = s.replace(/\r\n?|\n/g, '\r\n');
  return s;
}
