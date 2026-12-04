/**
 * The readable text of a parsed HTML document, with line breaks where the
 * page had them: a blank line between paragraphs, one line per list item,
 * table row and <br>, and preformatted text exactly as it was.
 *
 * core/text/clean's stripHtml does this with patterns on the raw string, and
 * some inputs make those patterns quadratic (200,000 unclosed "<a" take half a
 * minute). Walking the tree the browser's own parser built is linear, gets
 * entities, unclosed tags and whitespace right, and runs nothing: the page
 * parses with DOMParser, whose documents never run scripts or load images.
 */

const SKIP = new Set([
  'script', 'style', 'template', 'noscript', 'head', 'title', 'meta', 'link', 'iframe', 'object', 'embed',
  'svg', 'math', 'canvas', 'select', 'datalist',
]);
/** Blocks that stand apart, with a blank line before and after. */
const PARAGRAPH = new Set([
  'p', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'blockquote', 'pre', 'ul', 'ol', 'dl', 'table', 'hr', 'figure',
  'address', 'details', 'fieldset',
]);
/** Blocks that start a new line but not a new paragraph. */
const LINE = new Set([
  'div', 'section', 'article', 'main', 'header', 'footer', 'nav', 'aside', 'li', 'tr', 'dt', 'dd', 'figcaption',
  'summary', 'caption', 'form', 'body', 'thead', 'tbody', 'tfoot', 'option', 'legend',
]);

export interface HtmlTextOptions {
  /** Start list items with "•" or their number, as the page showed them. */
  bullets: boolean;
}

/**
 * The text so far, as a list of pieces. Reading the end of one long string
 * built with += makes V8 flatten it every time, which is quadratic; the end
 * of a list is cheap to look at and to trim.
 */
class Pieces {
  private parts: string[] = [];
  push(s: string) {
    if (s) this.parts.push(s);
  }
  get empty() {
    return this.parts.length === 0;
  }
  /** The last `n` characters, or fewer. */
  tail(n: number): string {
    let t = '';
    for (let i = this.parts.length - 1; i >= 0 && t.length < n; i--) {
      const p = this.parts[i]!;
      t = p.slice(Math.max(0, p.length - (n - t.length))) + t;
    }
    return t;
  }
  trimSpaces() {
    while (this.parts.length) {
      const p = this.parts[this.parts.length - 1]!;
      let e = p.length;
      while (e > 0 && (p[e - 1] === ' ' || p[e - 1] === '\t')) e--;
      if (e > 0) {
        this.parts[this.parts.length - 1] = p.slice(0, e);
        return;
      }
      this.parts.pop();
    }
  }
  dropFinalNewline() {
    const last = this.parts.length - 1;
    if (last >= 0 && this.parts[last]!.endsWith('\n')) this.parts[last] = this.parts[last]!.slice(0, -1);
  }
  toString() {
    return this.parts.join('');
  }
}

export function htmlText(root: Element, opts: HtmlTextOptions): string {
  const out = new Pieces();
  let pending = 0;
  let depth = 0;

  const flush = () => {
    if (pending && !out.empty) {
      out.trimSpaces();
      const have = out.tail(2).match(/\n*$/)![0].length;
      out.push('\n'.repeat(Math.max(0, pending - have)));
    }
    pending = 0;
  };
  const lineBreak = (n: number) => {
    pending = Math.max(pending, n);
  };
  const atLineStart = () => out.empty || /[\n \t]$/.test(out.tail(1));
  const raw = (s: string) => {
    if (!s) return;
    flush();
    out.push(s);
  };

  const walk = (node: Node, pre: boolean, list: { ordered: boolean; n: number } | null) => {
    if (node.nodeType === 3) {
      if (pre) return raw((node.nodeValue ?? '').replace(/\r\n?/g, '\n'));
      let s = (node.nodeValue ?? '').replace(/[ \t\n\r\f]+/g, ' ');
      if (s === ' ' && pending) return;
      flush();
      if (atLineStart()) s = s.replace(/^ /, '');
      out.push(s.replace(/\u00a0/g, ' '));
      return;
    }
    if (node.nodeType !== 1) return;
    const el = node as Element;
    const tag = el.localName;
    if (SKIP.has(tag)) return;

    if (tag === 'br') {
      out.trimSpaces();
      out.push('\n');
      pending = 0;
      return;
    }

    const para = PARAGRAPH.has(tag);
    if (para) lineBreak(2);
    else if (LINE.has(tag)) lineBreak(1);

    if (tag === 'hr') return;
    if ((tag === 'td' || tag === 'th') && el.previousElementSibling) raw('\t');

    let inner = list;
    if (tag === 'ul' || tag === 'ol') {
      const start = Number(el.getAttribute('start') ?? '1');
      inner = { ordered: tag === 'ol', n: Number.isFinite(start) ? start : 1 };
      depth++;
    }
    if (tag === 'li' && list && opts.bullets) {
      raw('  '.repeat(Math.max(0, depth - 1)) + (list.ordered ? `${list.n++}. ` : '• '));
    }

    const isPre = pre || tag === 'pre' || tag === 'textarea';
    for (const child of Array.from(el.childNodes)) walk(child, isPre, tag === 'li' ? null : inner);
    if (tag === 'pre') out.dropFinalNewline();

    if (tag === 'ul' || tag === 'ol') depth--;
    if (para) lineBreak(2);
    else if (LINE.has(tag)) lineBreak(1);
  };

  walk(root, false, null);
  out.trimSpaces();
  return out.toString().replace(/^\n+/, '').trimEnd();
}
