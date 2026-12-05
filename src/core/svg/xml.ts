/**
 * A small XML reader and writer for SVG files.
 *
 * Why not DOMParser: it is missing in workers, and an SVG worth optimising can
 * be megabytes of path data that should not freeze the page. It would also
 * hand back live DOM nodes, and a visitor's SVG must never get near the
 * document (see ../../routes/tools/svg-tools.tsx). This reader builds plain
 * objects, so the same code runs in the worker, in the tests and as the
 * main-thread fallback.
 *
 * It is strict where a browser is strict: a file DOMParser would reject (a
 * mismatched tag, an unquoted attribute, two roots) is rejected here too, with
 * a line number, because a browser will not draw it either. Attribute values
 * and text are kept RAW, entity references included, so writing a document
 * back out changes nothing the tools did not mean to change.
 */

export interface XAttr {
  name: string;
  /** As written between the quotes, entity references and all. */
  value: string;
}

export interface XElement {
  type: 'element';
  name: string;
  attrs: XAttr[];
  children: XNode[];
}

export type XNode =
  | XElement
  | { type: 'text'; value: string }
  | { type: 'comment'; value: string }
  | { type: 'cdata'; value: string }
  | { type: 'pi'; value: string }
  | { type: 'doctype'; value: string };

export interface XDocument {
  /** Everything at the top level, the root element included. */
  children: XNode[];
  root: XElement;
}

export class XmlError extends Error {
  constructor(
    message: string,
    readonly line: number,
  ) {
    super(`${message} (line ${line})`);
    this.name = 'XmlError';
  }
}

const NAME_END = /[\s/>=]/;

export function parseXml(text: string): XDocument {
  const top: XNode[] = [];
  const stack: XElement[] = [];
  let root: XElement | null = null;
  let i = 0;
  const n = text.length;

  const fail = (message: string, at = i): never => {
    let line = 1;
    for (let k = 0; k < at && k < n; k++) if (text.charCodeAt(k) === 10) line++;
    throw new XmlError(message, line);
  };
  const push = (node: XNode) => {
    const parent = stack[stack.length - 1];
    if (parent) parent.children.push(node);
    else top.push(node);
  };
  const until = (end: string, what: string): string => {
    const at = text.indexOf(end, i);
    if (at < 0) fail(`${what} is not closed`);
    const value = text.slice(i, at);
    i = at + end.length;
    return value;
  };

  while (i < n) {
    if (text.charCodeAt(i) !== 60 /* < */) {
      const at = text.indexOf('<', i);
      const end = at < 0 ? n : at;
      const value = text.slice(i, end);
      if (stack.length === 0 && value.trim() !== '') fail('Text outside the root element');
      push({ type: 'text', value });
      i = end;
      continue;
    }

    if (text.startsWith('<!--', i)) {
      i += 4;
      push({ type: 'comment', value: until('-->', 'A comment') });
    } else if (text.startsWith('<![CDATA[', i)) {
      i += 9;
      push({ type: 'cdata', value: until(']]>', 'A CDATA section') });
    } else if (text.startsWith('<?', i)) {
      i += 2;
      push({ type: 'pi', value: until('?>', 'A processing instruction') });
    } else if (text.slice(i, i + 9).toUpperCase() === '<!DOCTYPE') {
      const start = i + 9;
      let depth = 0;
      let quote = '';
      let k = start;
      for (; k < n; k++) {
        const c = text[k];
        if (quote) {
          if (c === quote) quote = '';
        } else if (c === '"' || c === "'") quote = c;
        else if (c === '[') depth++;
        else if (c === ']') depth--;
        else if (c === '>' && depth <= 0) break;
      }
      if (k >= n) fail('The DOCTYPE is not closed');
      push({ type: 'doctype', value: text.slice(start, k).trim() });
      i = k + 1;
    } else if (text.startsWith('</', i)) {
      const at = i;
      i += 2;
      const name = until('>', 'An end tag').trim();
      const open = stack.pop();
      if (!open) fail(`</${name}> has no matching start tag`, at);
      if (open!.name !== name) fail(`</${name}> closes <${open!.name}>`, at);
    } else {
      const at = i;
      i++;
      let k = i;
      while (k < n && !NAME_END.test(text[k]!)) k++;
      const name = text.slice(i, k);
      if (!name) fail('A tag has no name');
      i = k;
      const el: XElement = { type: 'element', name, attrs: [], children: [] };
      let selfClosing = false;
      for (;;) {
        while (i < n && /\s/.test(text[i]!)) i++;
        if (i >= n) fail(`<${name}> is not closed`, at);
        if (text.startsWith('/>', i)) {
          selfClosing = true;
          i += 2;
          break;
        }
        if (text[i] === '>') {
          i++;
          break;
        }
        let e = i;
        while (e < n && !NAME_END.test(text[e]!)) e++;
        const attrName = text.slice(i, e);
        if (!attrName) fail(`Unexpected "${text[i]}" in <${name}>`);
        i = e;
        while (i < n && /\s/.test(text[i]!)) i++;
        if (text[i] !== '=') fail(`The attribute ${attrName} has no value`);
        i++;
        while (i < n && /\s/.test(text[i]!)) i++;
        const q = text[i];
        if (q !== '"' && q !== "'") fail(`The value of ${attrName} is not in quotes`);
        const close = text.indexOf(q!, i + 1);
        if (close < 0) fail(`The value of ${attrName} is not closed`);
        const value = text.slice(i + 1, close);
        if (value.includes('<')) fail(`The value of ${attrName} contains "<"`);
        if (el.attrs.some((a) => a.name === attrName)) fail(`${attrName} is set twice on <${name}>`);
        el.attrs.push({ name: attrName, value });
        i = close + 1;
      }

      if (stack.length === 0) {
        if (root) fail('A second root element', at);
        root = el;
      }
      push(el);
      if (!selfClosing) stack.push(el);
    }
  }

  if (stack.length) fail(`<${stack[stack.length - 1]!.name}> is not closed`);
  if (!root) fail('There is no root element');
  return { children: top, root: root! };
}

export function serializeXml(doc: XDocument | XNode[]): string {
  const nodes = Array.isArray(doc) ? doc : doc.children;
  let out = '';
  for (const node of nodes) out += serializeNode(node);
  return out;
}

export function serializeNode(node: XNode): string {
  switch (node.type) {
    case 'text':
      return node.value;
    case 'comment':
      return `<!--${node.value}-->`;
    case 'cdata':
      return `<![CDATA[${node.value}]]>`;
    case 'pi':
      return `<?${node.value}?>`;
    case 'doctype':
      return `<!DOCTYPE ${node.value}>`;
    case 'element': {
      let out = `<${node.name}`;
      for (const a of node.attrs) {
        const q = a.value.includes('"') ? "'" : '"';
        out += ` ${a.name}=${q}${a.value}${q}`;
      }
      if (node.children.length === 0) return `${out}/>`;
      out += '>';
      for (const c of node.children) out += serializeNode(c);
      return `${out}</${node.name}>`;
    }
  }
}

const NAMED: Record<string, string> = { lt: '<', gt: '>', amp: '&', quot: '"', apos: "'" };

/** The five predefined entities and numeric references. Others are left as written. */
export function decodeEntities(raw: string): string {
  if (!raw.includes('&')) return raw;
  return raw.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (whole, body: string) => {
    if (body[0] === '#') {
      const code = body[1] === 'x' || body[1] === 'X' ? parseInt(body.slice(2), 16) : parseInt(body.slice(1), 10);
      return code > 0 && code <= 0x10ffff ? String.fromCodePoint(code) : whole;
    }
    return NAMED[body] ?? whole;
  });
}

export function getAttr(el: XElement, name: string): string | undefined {
  return el.attrs.find((a) => a.name === name)?.value;
}

export function setAttr(el: XElement, name: string, value: string): void {
  const hit = el.attrs.find((a) => a.name === name);
  if (hit) hit.value = value;
  else el.attrs.push({ name, value });
}

/** Every element under and including `el`, parents before children. */
export function walk(el: XElement, visit: (el: XElement, parent: XElement | null) => void, parent: XElement | null = null): void {
  visit(el, parent);
  for (const c of el.children) if (c.type === 'element') walk(c, visit, el);
}

/** The element's name without its namespace prefix. */
export function localName(name: string): string {
  const at = name.indexOf(':');
  return at < 0 ? name : name.slice(at + 1);
}
