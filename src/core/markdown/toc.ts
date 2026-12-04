/**
 * A table of contents for a Markdown document: one link per heading, nested
 * by level, with the anchors GitHub, GitLab and most renderers generate.
 *
 * Headings come from marked's lexer, so a "#" inside a code block is not a
 * heading and an underlined (setext) heading is one, exactly as rendered.
 */
import { Lexer, type Token, type Tokens } from 'marked';
import { plainText, slugger } from './anchors';

export interface TocOptions {
  minLevel: number;
  maxLevel: number;
  ordered: boolean;
}

function headings(tokens: Token[]): Tokens.Heading[] {
  // Headings can sit inside quotes and list items too; they get anchors as well.
  const out: Tokens.Heading[] = [];
  const walk = (ts: Token[]) => {
    for (const t of ts) {
      if (t.type === 'heading') out.push(t as Tokens.Heading);
      else if (t.type === 'blockquote') walk((t as Tokens.Blockquote).tokens);
      else if (t.type === 'list') for (const item of (t as Tokens.List).items) walk(item.tokens);
    }
  };
  walk(tokens);
  return out;
}

const escapeText = (s: string) => s.replace(/([\\[\]])/g, '\\$1');

export function markdownToc(md: string, opts: TocOptions): string {
  const slug = slugger();
  // Every heading takes its anchor, in range or not, so repeats are numbered as the renderer numbers them.
  const all = headings(new Lexer({ gfm: true }).lex(md)).map((h) => {
    const text = plainText(h.tokens, h.text).trim();
    return { level: h.depth, text, id: slug(text) };
  });
  const lines: string[] = [];
  const stack: { level: number; indent: number; count: number }[] = [];
  let topCount = 0;
  for (const h of all) {
    if (h.level < opts.minLevel || h.level > opts.maxLevel) continue;
    while (stack.length && stack[stack.length - 1]!.level >= h.level) stack.pop();
    const parent = stack[stack.length - 1];
    const n = parent ? ++parent.count : ++topCount;
    const marker = opts.ordered ? `${n}.` : '-';
    const indent = parent ? parent.indent : 0;
    lines.push(`${' '.repeat(indent)}${marker} [${escapeText(h.text)}](#${h.id})`);
    stack.push({ level: h.level, indent: indent + marker.length + 1, count: 0 });
  }
  return lines.join('\n');
}
