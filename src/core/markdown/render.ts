/**
 * Markdown to safe HTML, for the editor's preview and Markdown to HTML.
 *
 * marked does the parsing (CommonMark plus GitHub tables, strikethrough and
 * task lists). It passes raw HTML straight through, as Markdown allows, so
 * everything it returns goes through DOMPurify before it reaches the page:
 * a pasted README must not be able to run a script or an onerror handler.
 */
import { Marked } from 'marked';
import DOMPurify from 'dompurify';
import { plainText, slugger } from './anchors';

export { slugger } from './anchors';

export function renderMarkdown(md: string): string {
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
  return DOMPurify.sanitize(marked.parse(md) as string);
}
