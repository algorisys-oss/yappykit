/**
 * A table of contents that picks its own heading levels.
 *
 * The visitor says how deep the contents should go; which levels that means
 * depends on the document. Most READMEs and articles have one # title and
 * their sections at ##, so the title is left out and the list starts at ##.
 * A document with several # headings uses them as its sections.
 */
import { Lexer, type Token, type Tokens } from 'marked';
import { markdownToc } from './toc';

export type TocDepth = 'sections' | 'subsections' | 'all';

export interface AutoTocOptions {
  depth: TocDepth;
  ordered: boolean;
}

function levels(tokens: Token[], out: number[]) {
  for (const t of tokens) {
    if (t.type === 'heading') out.push((t as Tokens.Heading).depth);
    else if (t.type === 'blockquote') levels((t as Tokens.Blockquote).tokens, out);
    else if (t.type === 'list') for (const item of (t as Tokens.List).items) levels(item.tokens, out);
  }
}

export function autoToc(md: string, opts: AutoTocOptions): string {
  const found: number[] = [];
  levels(new Lexer({ gfm: true }).lex(md), found);
  if (!found.length) return '';
  const titles = found.filter((l) => l === 1).length;
  const below = found.filter((l) => l > 1);
  const top = titles === 1 && below.length ? Math.min(...below) : Math.min(...found);
  const maxLevel = opts.depth === 'sections' ? top : opts.depth === 'subsections' ? top + 1 : 6;
  return markdownToc(md, { minLevel: top, maxLevel, ordered: opts.ordered });
}
