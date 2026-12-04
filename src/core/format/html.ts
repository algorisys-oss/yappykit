import { minifyCss } from './css';
import { tidyTag, tokenizeMarkup, type MarkupToken } from './markup';

/**
 * HTML minify and format, both careful about the one thing that makes HTML
 * whitespace hard: between inline elements a space is visible, between blocks
 * it is not. So neither one moves a line break into or out of inline content,
 * and pre, textarea and script content is never reflowed.
 */

const RAW = new Set(['script', 'style', 'textarea', 'title']);
const VOID = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'param', 'source', 'track', 'wbr', 'keygen']);
const BLOCK = new Set([
  'html', 'head', 'body', 'title', 'meta', 'link', 'script', 'style', 'base', 'noscript', 'template', 'div', 'p',
  'ul', 'ol', 'li', 'dl', 'dt', 'dd', 'table', 'thead', 'tbody', 'tfoot', 'tr', 'td', 'th', 'caption', 'colgroup',
  'col', 'section', 'article', 'aside', 'header', 'footer', 'nav', 'main', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6',
  'form', 'fieldset', 'legend', 'blockquote', 'figure', 'figcaption', 'hr', 'br', 'pre', 'address', 'details',
  'summary', 'dialog', 'hgroup', 'menu', 'search', 'option', 'optgroup',
]);
const INLINE = new Set([
  'a', 'abbr', 'b', 'bdi', 'bdo', 'br', 'button', 'cite', 'code', 'data', 'dfn', 'em', 'i', 'img', 'input', 'kbd',
  'label', 'mark', 'meter', 'output', 'progress', 'q', 'ruby', 'rp', 'rt', 's', 'samp', 'select', 'small', 'span',
  'strong', 'sub', 'sup', 'time', 'u', 'var', 'wbr', 'textarea', 'del', 'ins', 'picture', 'source',
]);

const conditional = (raw: string) => /^<!--\[|<!\[endif\]-->$/.test(raw);

export function minifyHtml(html: string): string {
  const toks: MarkupToken[] = [];
  for (const t of tokenizeMarkup(html, { rawText: RAW })) {
    if (t.type === 'comment' && !conditional(t.raw)) continue;
    const last = toks[toks.length - 1];
    if (t.type === 'text' && last?.type === 'text') last.raw += t.raw;
    else toks.push(t.type === 'text' ? { ...t } : t);
  }
  const blockish = (t: MarkupToken | undefined) =>
    !t || t.type === 'doctype' || t.type === 'pi' || t.type === 'comment' || ((t.type === 'open' || t.type === 'close') && BLOCK.has(t.name));

  let pre = 0;
  let out = '';
  for (let k = 0; k < toks.length; k++) {
    const t = toks[k]!;
    if (t.type === 'open' || t.type === 'close') {
      if (t.name === 'pre') pre += t.type === 'open' ? 1 : -1;
      out += tidyTag(t.raw);
      continue;
    }
    if (t.type !== 'text') {
      out += t.raw;
      continue;
    }
    const prev = toks[k - 1];
    const parent = prev?.type === 'open' && RAW.has(prev.name) ? prev.name : '';
    if (parent === 'textarea' || pre > 0) out += t.raw;
    else if (parent === 'style') out += minifyCss(t.raw);
    else if (parent === 'script') out += t.raw.trim();
    else {
      let s = t.raw.replace(/\s+/g, ' ');
      if (blockish(prev)) s = s.trimStart();
      if (blockish(toks[k + 1])) s = s.trimEnd();
      out += s;
    }
  }
  return out;
}

type Node =
  | { kind: 'element'; name: string; open: string; close: string; children: Node[] }
  | { kind: 'text'; raw: string }
  | { kind: 'other'; raw: string; inline: boolean };

function buildTree(html: string): Node[] {
  const root: Node[] = [];
  const stack: Extract<Node, { kind: 'element' }>[] = [];
  const here = () => (stack.length ? stack[stack.length - 1]!.children : root);
  const top = () => stack[stack.length - 1]?.name;
  for (const t of tokenizeMarkup(html, { rawText: RAW })) {
    if (t.type === 'open') {
      // The end tags HTML lets you leave out: a new <li> closes the last one.
      const n = t.name;
      if (n === 'li' && top() === 'li') stack.pop();
      else if ((n === 'dt' || n === 'dd') && (top() === 'dt' || top() === 'dd')) stack.pop();
      else if ((n === 'td' || n === 'th') && (top() === 'td' || top() === 'th')) stack.pop();
      else if (n === 'tr') {
        if (top() === 'td' || top() === 'th') stack.pop();
        if (top() === 'tr') stack.pop();
      } else if (n === 'option' && top() === 'option') stack.pop();
      else if (top() === 'p' && BLOCK.has(n) && !INLINE.has(n)) stack.pop();
      const el: Node = { kind: 'element', name: n, open: t.raw, close: '', children: [] };
      here().push(el);
      if (!VOID.has(n) && !t.selfClosing) {
        el.close = `</${t.raw.slice(1).match(/^[^\s>/]+/)![0]}>`;
        stack.push(el);
      }
    } else if (t.type === 'close') {
      const at = stack.map((e) => e.name).lastIndexOf(t.name);
      if (at < 0) here().push({ kind: 'other', raw: t.raw, inline: true });
      else {
        stack[at]!.close = t.raw;
        stack.length = at;
      }
    } else if (t.type === 'text') here().push({ kind: 'text', raw: t.raw });
    else here().push({ kind: 'other', raw: t.raw, inline: false });
  }
  return root;
}

const rawOf = (n: Node): string =>
  n.kind === 'element' ? n.open + n.children.map(rawOf).join('') + n.close : n.raw;

const isInline = (n: Node): boolean =>
  n.kind === 'text' ||
  (n.kind === 'other' && n.inline) ||
  (n.kind === 'element' && INLINE.has(n.name) && n.children.every(isInline));

function inlineHtml(n: Node): string {
  if (n.kind === 'text') return n.raw.replace(/\s+/g, ' ');
  if (n.kind === 'other') return n.raw;
  if (n.name === 'textarea') return tidyTag(n.open) + n.children.map(rawOf).join('') + n.close;
  return tidyTag(n.open) + n.children.map(inlineHtml).join('') + n.close;
}

function dedent(text: string): string[] {
  const lines = text.replace(/^\s*\n|\n\s*$/g, '').split('\n');
  const indent = Math.min(...lines.filter((l) => l.trim()).map((l) => l.match(/^[ \t]*/)![0].length));
  return lines.map((l) => l.slice(indent).trimEnd());
}

export function formatHtml(html: string, opts: { indent?: string; width?: number } = {}): string {
  const unit = opts.indent ?? '  ';
  const width = opts.width ?? 80;
  const lines: string[] = [];
  const pad = (d: number) => unit.repeat(d);

  function children(nodes: Node[], depth: number) {
    let run = '';
    const flush = () => {
      const s = run.trim();
      if (s) lines.push(pad(depth) + s);
      run = '';
    };
    for (const n of nodes) {
      if (isInline(n)) {
        run += inlineHtml(n);
        if (n.kind === 'element' && n.name === 'br') flush();
      } else {
        flush();
        block(n, depth);
      }
    }
    flush();
  }

  function block(n: Node, depth: number) {
    if (n.kind !== 'element') {
      lines.push(pad(depth) + n.raw.trim());
      return;
    }
    const open = tidyTag(n.open);
    if (!n.close) {
      lines.push(pad(depth) + open);
      return;
    }
    if (n.name === 'pre' || n.name === 'textarea') {
      lines.push(pad(depth) + open + n.children.map(rawOf).join('') + n.close);
      return;
    }
    if (n.name === 'script' || n.name === 'style') {
      const body = n.children.map(rawOf).join('');
      if (!body.trim()) lines.push(pad(depth) + open + n.close);
      else {
        lines.push(pad(depth) + open);
        for (const l of dedent(body)) lines.push(l ? pad(depth + 1) + l : '');
        lines.push(pad(depth) + n.close);
      }
      return;
    }
    if (n.children.every(isInline)) {
      const content = n.children.map(inlineHtml).join('').trim();
      const one = pad(depth) + open + content + n.close;
      if (!content || one.length <= width) {
        lines.push(one);
        return;
      }
    }
    lines.push(pad(depth) + open);
    children(n.children, depth + 1);
    lines.push(pad(depth) + n.close);
  }

  children(buildTree(html), 0);
  return lines.join('\n');
}
