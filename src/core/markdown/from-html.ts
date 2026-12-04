/**
 * HTML to Markdown, from an already parsed document.
 *
 * It takes a DOM node rather than a string so the parsing is the browser's:
 * the page hands it DOMParser's output, which is an inert document (no script
 * runs and nothing loads) built exactly as the browser would build the page.
 * Writing an HTML parser here would get the edge cases (unclosed <p>, stray
 * </li>, entities) wrong in ways the browser does not. Only the node API is
 * used (nodeType, localName, childNodes, getAttribute), so it is testable in
 * jsdom and holds no reference to the page.
 *
 * The output is CommonMark with GitHub tables, strikethrough and task lists.
 * Tags Markdown has no syntax for keep their text and lose their tag.
 */

/**
 * The most HTML these tools take. Parsing and walking run on the main thread,
 * and a megabyte of HTML (a long article with its markup) takes well under a
 * second; past that the page says so instead of freezing.
 */
export const MAX_HTML_CHARS = 1_000_000;

export function checkHtmlSize(html: string): void {
  if (html.length > MAX_HTML_CHARS) {
    const n = (x: number) => x.toLocaleString('en');
    throw new Error(`That is ${n(html.length)} characters. This tool takes up to ${n(MAX_HTML_CHARS)} at a time: split the HTML and run it in parts.`);
  }
}

const BLOCK = new Set([
  'address', 'article', 'aside', 'blockquote', 'body', 'dd', 'details', 'dialog', 'div', 'dl', 'dt', 'fieldset',
  'figcaption', 'figure', 'footer', 'form', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'header', 'hgroup', 'hr', 'li',
  'main', 'nav', 'ol', 'p', 'pre', 'section', 'summary', 'table', 'ul',
]);
const SKIP = new Set([
  'script', 'style', 'template', 'noscript', 'head', 'title', 'meta', 'link', 'iframe', 'object', 'embed',
  'svg', 'math', 'canvas', 'video', 'audio', 'select', 'textarea', 'button',
]);

const isElement = (n: Node): n is Element => n.nodeType === 1;
const isText = (n: Node) => n.nodeType === 3;

/** Characters that would turn plain text into Markdown syntax anywhere in a line. */
const escapeInline = (s: string) => s.replace(/[\\*_`[\]]/g, '\\$&').replace(/<(?=[A-Za-z/!?])/g, '\\<');

/** Characters that only mean something at the start of a line. */
function escapeLineStart(line: string): string {
  return line
    .replace(/^(\s*)(#{1,6})(?=\s|$)/, '$1\\$2')
    .replace(/^(\s*)([>+-])(?=\s|$)/, '$1\\$2')
    .replace(/^(\s*)(\d{1,9})([.)])(?=\s|$)/, '$1$2\\$3');
}

const collapse = (s: string) => s.replace(/[ \t\n\r\f]+/g, ' ');

/** Backticks around code, one more than the longest run inside it. */
function codeSpan(text: string): string {
  const longest = Math.max(0, ...(text.match(/`+/g) ?? []).map((r) => r.length));
  const ticks = '`'.repeat(longest + 1);
  const pad = text.startsWith('`') || text.endsWith('`') ? ' ' : '';
  return ticks + pad + text + pad + ticks;
}

/** Bold, italic and strike markers hug the words; the spaces around them stay outside. */
function wrap(inner: string, marker: string): string {
  if (!inner.trim()) return inner;
  const lead = inner.match(/^\s*/)![0];
  const trail = inner.match(/\s*$/)![0];
  return `${lead}${marker}${inner.trim()}${marker}${trail}`;
}

function destination(url: string): string {
  return /[\s()<>]/.test(url) ? `<${url.replace(/[<>]/g, (c) => encodeURIComponent(c))}>` : url;
}

const titlePart = (el: Element) => {
  const t = el.getAttribute('title');
  return t ? ` "${t.replace(/"/g, '\\"')}"` : '';
};

/** A hard line break inside a paragraph: a backslash, which survives editors that strip trailing spaces. */
const HARD_BREAK = '\\\n';

function inline(node: Node, inPre = false): string {
  if (isText(node)) return escapeInline(collapse(node.nodeValue ?? ''));
  if (!isElement(node)) return '';
  const tag = node.localName;
  if (SKIP.has(tag)) return '';
  const children = () => Array.from(node.childNodes, (c) => inline(c, inPre)).join('');
  switch (tag) {
    case 'br':
      return HARD_BREAK;
    case 'strong':
    case 'b':
      return wrap(children(), '**');
    case 'em':
    case 'i':
      return wrap(children(), '*');
    case 'del':
    case 's':
    case 'strike':
      return wrap(children(), '~~');
    case 'code':
    case 'kbd':
    case 'samp':
      return codeSpan(collapse(node.textContent ?? ''));
    case 'a': {
      const text = children().trim();
      const href = node.getAttribute('href');
      if (!href) return text;
      return `[${text}](${destination(href)}${titlePart(node)})`;
    }
    case 'img': {
      const src = node.getAttribute('src');
      if (!src) return '';
      const alt = collapse(node.getAttribute('alt') ?? '').replace(/[[\]\\]/g, '\\$&');
      return `![${alt}](${destination(src)}${titlePart(node)})`;
    }
    case 'input':
      return node.getAttribute('type') === 'checkbox' ? (node.hasAttribute('checked') ? '[x] ' : '[ ] ') : '';
    default:
      // A block inside an inline (a <div> inside an <a>) can only be read as words here.
      return BLOCK.has(tag) ? ` ${children()} ` : children();
  }
}

/** Inline Markdown gathered from several nodes, made into a paragraph. */
function paragraph(text: string): string {
  return text
    .split(HARD_BREAK)
    .map((line) => escapeLineStart(line.replace(/ {2,}/g, ' ').trim()))
    .join(HARD_BREAK)
    .replace(/(?:\\\n)+$/, '')
    .trim();
}

const indentRest = (text: string, by: string) => text.split('\n').map((l, i) => (i === 0 || l === '' ? l : by + l)).join('\n');

function list(el: Element): string {
  const ordered = el.localName === 'ol';
  let n = Number(el.getAttribute('start') ?? '1');
  if (!Number.isFinite(n)) n = 1;
  const items: string[] = [];
  for (const child of Array.from(el.childNodes)) {
    if (!isElement(child) || child.localName !== 'li') continue;
    const marker = ordered ? `${n++}. ` : '- ';
    // Blocks inside one item sit on consecutive lines, so the list stays tight.
    const body = containerBlocks(child).join('\n');
    items.push(marker + indentRest(body, ' '.repeat(marker.length)));
  }
  return items.join('\n');
}

function fence(el: Element): string {
  const code = el.querySelector('code');
  const cls = `${code?.getAttribute('class') ?? ''} ${el.getAttribute('class') ?? ''}`;
  const lang = cls.match(/(?:^|\s)(?:language|lang)-([\w+#.-]+)/)?.[1] ?? '';
  const text = (el.textContent ?? '').replace(/\n$/, '');
  const longest = Math.max(0, ...(text.match(/`{3,}/g) ?? []).map((r) => r.length));
  const ticks = '`'.repeat(Math.max(3, longest + 1));
  return `${ticks}${lang}\n${text}\n${ticks}`;
}

function cell(el: Element): string {
  return paragraph(Array.from(el.childNodes, (c) => inline(c)).join(''))
    .replace(/\\\n/g, ' ')
    .replace(/\|/g, '\\|');
}

function table(el: Element): string {
  const rows = Array.from(el.querySelectorAll('tr')).map((tr) =>
    Array.from(tr.children)
      .filter((c) => c.localName === 'td' || c.localName === 'th')
      .map(cell),
  );
  if (!rows.length) return '';
  const width = Math.max(...rows.map((r) => r.length));
  const line = (r: string[]) => `| ${Array.from({ length: width }, (_, i) => r[i] ?? '').join(' | ')} |`;
  const [head, ...body] = rows as [string[], ...string[][]];
  return [line(head), `| ${Array(width).fill('---').join(' | ')} |`, ...body.map(line)].join('\n');
}

function block(el: Element): string {
  const tag = el.localName;
  if (/^h[1-6]$/.test(tag)) {
    const text = paragraph(inline(el)).replace(/\\\n/g, ' ');
    return text ? `${'#'.repeat(Number(tag[1]))} ${text}` : '';
  }
  switch (tag) {
    case 'ul':
    case 'ol':
      return list(el);
    case 'pre':
      return fence(el);
    case 'hr':
      return '---';
    case 'table':
      return table(el);
    case 'blockquote':
      return containerBlocks(el)
        .join('\n\n')
        .split('\n')
        .map((l) => (l ? `> ${l}` : '>'))
        .join('\n');
    default:
      return containerBlocks(el).join('\n\n');
  }
}

/** The Markdown blocks inside an element: its loose inline content as paragraphs, its block children as themselves. */
function containerBlocks(el: Element): string[] {
  const out: string[] = [];
  let buffer = '';
  const flush = () => {
    const p = paragraph(buffer);
    if (p) out.push(p);
    buffer = '';
  };
  for (const child of Array.from(el.childNodes)) {
    if (isElement(child) && (BLOCK.has(child.localName) || SKIP.has(child.localName))) {
      flush();
      if (SKIP.has(child.localName)) continue;
      const b = block(child);
      if (b) out.push(b);
    } else {
      buffer += inline(child);
    }
  }
  flush();
  return out;
}

export function htmlToMarkdown(root: Element): string {
  const md = containerBlocks(root).join('\n\n').trim();
  return md ? md + '\n' : '';
}
