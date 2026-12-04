/**
 * Markdown to HTML without the cleaning step, for the Markdown worker.
 *
 * renderMarkdown parses and then cleans with DOMPurify, which needs a DOM, and
 * a worker has none. Parsing is the part that has to sit in a worker: marked
 * takes seconds on some short inputs (thousands of unclosed "*a"), and only
 * killing the thread stops it. So the worker runs this, and the page cleans
 * the result with safeHtml before it goes anywhere near the document.
 *
 * The heading renderer matches render.ts, so both give the same HTML.
 */
import { Marked } from 'marked';
import { plainText, slugger } from './anchors';

export function markdownHtml(md: string): string {
  const slug = slugger();
  const marked = new Marked({ gfm: true, async: false });
  marked.use({
    renderer: {
      heading({ tokens, depth }) {
        const id = slug(plainText(tokens));
        return `<h${depth} id="${id.replace(/"/g, '&quot;')}">${this.parser.parseInline(tokens)}</h${depth}>\n`;
      },
    },
  });
  return marked.parse(md) as string;
}

/**
 * A file name for a document: its first # heading as a slug, or "document".
 * Read line by line rather than with a pattern over the whole text, so a
 * huge paste costs one pass.
 */
export function fileStem(md: string): string {
  for (const line of md.split('\n', 2000)) {
    if (!line.startsWith('# ')) continue;
    const slug = slugger()(line.slice(2).replace(/[*_`~[\]]/g, ''))
      .replace(/-+/g, '-')
      .replace(/^-|-$/g, '')
      .slice(0, 60)
      .replace(/-$/, '');
    if (slug) return slug;
  }
  return 'document';
}

const escapeText = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/** A fragment as a page that opens on its own: doctype, UTF-8 and a title. */
export function htmlPage(body: string, title: string): string {
  return (
    '<!DOCTYPE html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n' +
    '<meta name="viewport" content="width=device-width, initial-scale=1">\n' +
    `<title>${escapeText(title || 'Document')}</title>\n</head>\n<body>\n${body}</body>\n</html>\n`
  );
}
