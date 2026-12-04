import { tidyTag, tokenizeMarkup } from './markup';

/**
 * XML format, minify and well-formedness check.
 *
 * Formatting only moves whitespace that sits between tags. Text is data in
 * XML, so an element holding text, or text mixed with tags, is written back
 * exactly as it came, as is anything under xml:space="preserve".
 */

type Node =
  | { kind: 'element'; open: string; close: string; children: Node[]; raw: string }
  | { kind: 'text' | 'other'; raw: string };

function buildTree(xml: string): Node[] {
  const root: Node[] = [];
  const stack: { node: Extract<Node, { kind: 'element' }>; name: string; start: number }[] = [];
  const here = () => (stack.length ? stack[stack.length - 1]!.node.children : root);
  for (const t of tokenizeMarkup(xml, { caseSensitive: true })) {
    if (t.type === 'open') {
      const node: Node = { kind: 'element', open: t.raw, close: '', children: [], raw: t.raw };
      here().push(node);
      if (!t.selfClosing) stack.push({ node, name: t.name, start: t.start });
    } else if (t.type === 'close') {
      const at = stack.map((s) => s.name).lastIndexOf(t.name);
      if (at < 0) {
        here().push({ kind: 'other', raw: t.raw });
        continue;
      }
      const open = stack[at]!;
      open.node.close = t.raw;
      open.node.raw = xml.slice(open.start, t.start + t.raw.length);
      stack.length = at;
    } else here().push({ kind: t.type === 'text' || t.type === 'cdata' ? 'text' : 'other', raw: t.raw });
  }
  return root;
}

const blank = (n: Node) => n.kind === 'text' && !n.raw.trim() && !n.raw.startsWith('<![CDATA[');

export function formatXml(xml: string, opts: { indent?: string } = {}): string {
  const unit = opts.indent ?? '  ';
  const lines: string[] = [];
  const write = (nodes: Node[], depth: number) => {
    for (const n of nodes) {
      if (blank(n)) continue;
      const pad = unit.repeat(depth);
      if (n.kind !== 'element') {
        lines.push(pad + n.raw.trim());
        continue;
      }
      const open = tidyTag(n.open);
      const kids = n.children.filter((c) => !blank(c));
      const hasText = kids.some((c) => c.kind === 'text');
      const hasElements = kids.some((c) => c.kind !== 'text');
      if (!n.close) lines.push(pad + open);
      else if (/\sxml:space\s*=\s*["']preserve["']/.test(n.open) || (hasText && hasElements)) {
        lines.push(pad + open + n.raw.slice(n.open.length));
      } else if (!hasElements) lines.push(pad + open + n.children.map((c) => c.raw).join('') + n.close);
      else {
        lines.push(pad + open);
        write(n.children, depth + 1);
        lines.push(pad + n.close);
      }
    }
  };
  write(buildTree(xml), 0);
  return lines.join('\n');
}

export function minifyXml(xml: string): string {
  let out = '';
  let preserve = 0;
  const preserving: boolean[] = [];
  for (const t of tokenizeMarkup(xml, { caseSensitive: true })) {
    if (t.type === 'open') {
      const p = /\sxml:space\s*=\s*["']preserve["']/.test(t.raw);
      if (!t.selfClosing) {
        preserving.push(p);
        if (p) preserve++;
      }
      out += tidyTag(t.raw);
    } else if (t.type === 'close') {
      if (preserving.pop()) preserve--;
      out += tidyTag(t.raw);
    } else if (t.type === 'text' && !t.raw.trim() && preserve === 0) continue;
    else out += t.raw;
  }
  return out;
}

export interface ParserErrorLocation {
  line: number | null;
  column: number | null;
  message: string;
}

/**
 * DOMParser reports a malformed document as a <parsererror> element whose
 * text differs by engine. Chromium and WebKit write "error on line L at column
 * C: ...", Firefox "XML Parsing Error: ... Line Number L, Column C:", and
 * jsdom (the test runner) "L:C: ...".
 */
export function locateParserError(text: string): ParserErrorLocation {
  let m = text.match(/error on line (\d+) at column (\d+):\s*([^\n]*)/);
  if (m) return { line: +m[1]!, column: +m[2]!, message: m[3]!.trim() };
  m = text.match(/XML Parsing Error:\s*([^\n]*)[\s\S]*?Line Number (\d+), Column (\d+)/);
  if (m) return { line: +m[2]!, column: +m[3]!, message: m[1]!.trim() };
  m = text.match(/^(\d+):(\d+):\s*([\s\S]*)$/);
  if (m) return { line: +m[1]!, column: +m[2]!, message: m[3]!.trim() };
  return { line: null, column: null, message: text.trim() };
}

export type XmlCheck =
  | { ok: true; root: string; elements: number }
  | ({ ok: false; excerpt: string } & ParserErrorLocation);

const ERROR_NS = new Set(['http://www.mozilla.org/newlayout/xml/parsererror.xml', 'http://www.w3.org/1999/xhtml']);

/** Checks the document is well-formed with the browser's own XML parser. It does not check a schema or DTD. */
export function validateXml(xml: string): XmlCheck {
  if (!xml.trim()) return { ok: false, line: null, column: null, message: 'There is no XML to check.', excerpt: '' };
  const doc = new DOMParser().parseFromString(xml, 'application/xml');
  const err = [...doc.getElementsByTagNameNS('*', 'parsererror')].find((e) => ERROR_NS.has(e.namespaceURI ?? ''));
  if (err) {
    const where = locateParserError(err.textContent ?? '');
    const excerpt = where.line ? (xml.split(/\r\n|\n|\r/)[where.line - 1] ?? '') : '';
    return { ok: false, ...where, excerpt };
  }
  return { ok: true, root: doc.documentElement.nodeName, elements: doc.getElementsByTagName('*').length };
}
