/**
 * The words of a Markdown document without its formatting, one line per
 * block, for comparing two versions by what they say.
 *
 * A paragraph becomes one line whatever its wrapping, so re-wrapping a file
 * at a different width, or writing __bold__ for **bold**, is not a change.
 * Code keeps its own lines, because there every character can matter.
 */
import { Lexer, type Token, type Tokens } from 'marked';
import { plainText } from './anchors';

const oneLine = (s: string) => s.replace(/\s*\n\s*/g, ' ').trim();
const inline = (tokens: Token[] | undefined, fallback: string) => oneLine(plainText(tokens as Tokens.Generic[], fallback));
const untag = (s: string) => s.replace(/<[^>\n]*>/g, '');

function blocks(tokens: Token[], indent: string, out: string[]) {
  for (const t of tokens) {
    switch (t.type) {
      case 'heading':
      case 'paragraph':
      case 'text': {
        const line = inline((t as Tokens.Paragraph).tokens, (t as Tokens.Paragraph).text);
        if (line) out.push(indent + line);
        break;
      }
      case 'code':
        for (const l of (t as Tokens.Code).text.split('\n')) out.push(indent + l);
        break;
      case 'blockquote':
        blocks((t as Tokens.Blockquote).tokens, indent, out);
        break;
      case 'list': {
        const list = t as Tokens.List;
        const start = typeof list.start === 'number' ? list.start : 1;
        list.items.forEach((item, i) => {
          const marker = list.ordered ? `${start + i}. ` : '• ';
          const inner: string[] = [];
          blocks(item.tokens, '', inner);
          inner.forEach((l, j) => out.push(j === 0 ? indent + marker + l : indent + '  ' + l));
        });
        break;
      }
      case 'table': {
        const table = t as Tokens.Table;
        out.push(indent + table.header.map((c) => inline(c.tokens, c.text)).join(' | '));
        for (const row of table.rows) out.push(indent + row.map((c) => inline(c.tokens, c.text)).join(' | '));
        break;
      }
      case 'html': {
        const line = oneLine(untag((t as Tokens.HTML).text));
        if (line) out.push(indent + line);
        break;
      }
    }
  }
}

export function markdownText(md: string): string {
  const out: string[] = [];
  blocks(new Lexer({ gfm: true }).lex(md), '', out);
  return out.join('\n');
}
