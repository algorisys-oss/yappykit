/**
 * What is inside an SVG file: size, elements, ids, colours, fonts, images,
 * anything active, and which parts the bytes go on.
 *
 * Read from the plain tree in ./xml, never from live DOM, so a hostile file
 * is only ever text being counted.
 */
import { decodeEntities, getAttr, localName, parseXml, serializeNode, type XElement, type XNode } from './xml';
import { intrinsicSize, type Size } from './size';

export interface SvgRisk {
  kind: 'script' | 'handler' | 'foreignObject' | 'external' | 'link';
  detail: string;
}

export interface SvgImage {
  embedded: boolean;
  mime: string | null;
  /** Decoded size of an embedded image. 0 for an external one. */
  bytes: number;
  href: string;
}

export interface SvgInspection {
  bytes: number;
  width: string | null;
  height: string | null;
  viewBox: string | null;
  /** In CSS pixels, or null when the file does not say (a browser then uses 300 x 150). */
  size: Size | null;
  title: string | null;
  elements: number;
  counts: { name: string; count: number }[];
  ids: string[];
  colours: { value: string; count: number }[];
  fonts: string[];
  images: SvgImage[];
  risks: SvgRisk[];
  breakdown: { label: string; bytes: number }[];
}

/** Editors' private namespaces. Nothing in them affects how the file draws. */
export const EDITOR_NAMESPACES = new Set([
  'http://www.inkscape.org/namespaces/inkscape',
  'http://sodipodi.sourceforge.net/DTD/sodipodi-0.dtd',
  'http://www.bohemiancoding.com/sketch/ns',
  'http://www.serif.com/',
  'http://ns.adobe.com/AdobeIllustrator/10.0/',
  'http://ns.adobe.com/Graphs/1.0/',
  'http://ns.adobe.com/AdobeSVGViewerExtensions/3.0/',
  'http://ns.adobe.com/Variables/1.0/',
  'http://ns.adobe.com/SaveForWeb/1.0/',
  'http://ns.adobe.com/Extensibility/1.0/',
  'http://ns.adobe.com/Flows/1.0/',
  'http://ns.adobe.com/ImageReplacement/1.0/',
  'http://ns.adobe.com/GenericCustomNamespace/1.0/',
  'http://ns.adobe.com/XPath/1.0/',
]);

/** The prefixes bound to editor namespaces anywhere in the tree. */
export function editorPrefixes(root: XElement): Set<string> {
  const out = new Set<string>();
  const visit = (el: XElement) => {
    for (const a of el.attrs) if (a.name.startsWith('xmlns:') && EDITOR_NAMESPACES.has(decodeEntities(a.value))) out.add(a.name.slice(6));
    for (const c of el.children) if (c.type === 'element') visit(c);
  };
  visit(root);
  return out;
}

export const prefixOf = (name: string): string | null => {
  const at = name.indexOf(':');
  return at < 0 ? null : name.slice(0, at);
};

const PAINT_ATTRS = new Set(['fill', 'stroke', 'stop-color', 'flood-color', 'lighting-color', 'color', 'solid-color']);
const NOT_COLOURS = new Set(['none', 'transparent', 'currentcolor', 'inherit', 'initial', 'unset', 'revert', 'auto', 'context-fill', 'context-stroke']);

/** A paint value as a colour worth showing, or null for none, url() and keywords. */
export function normalizeColour(raw: string): string | null {
  const v = raw.trim().toLowerCase();
  if (!v || NOT_COLOURS.has(v) || v.startsWith('url(')) return null;
  const hex = /^#([0-9a-f]{3,8})$/.exec(v);
  if (hex) {
    const h = hex[1]!;
    if (h.length === 3 || h.length === 4) return `#${[...h].map((c) => c + c).join('')}`;
    return h.length === 6 || h.length === 8 ? v : null;
  }
  if (/^(rgba?|hsla?)\([\d\s.,%/+-]+\)$/.test(v)) return v;
  return /^[a-z]+$/.test(v) ? v : null;
}

const encoder = new TextEncoder();
export const utf8Length = (s: string): number => {
  // Most SVG is ASCII, and counting it needs no allocation.
  for (let i = 0; i < s.length; i++) if (s.charCodeAt(i) > 0x7f) return encoder.encode(s).length;
  return s.length;
};

const STYLE_PAINT = /(?:^|[;{\s])(fill|stroke|stop-color|flood-color|lighting-color|color|solid-color)\s*:\s*([^;}!]+)/gi;
const STYLE_FONT = /(?:^|[;{\s])font-family\s*:\s*([^;}!]+)/gi;
const CSS_URL = /url\(\s*(['"]?)([^'")]*)\1\s*\)|@import\s+(['"])([^'"]+)\3/gi;
const TEXT_ELEMENTS = new Set(['text', 'tspan', 'textPath', 'style', 'script', 'title', 'desc']);

/** Decoded size of a data: URI's payload. */
function dataBytes(uri: string): number {
  const comma = uri.indexOf(',');
  const payload = uri.slice(comma + 1);
  if (/;base64$/i.test(uri.slice(0, comma))) {
    const clean = payload.replace(/\s+/g, '');
    const pad = clean.endsWith('==') ? 2 : clean.endsWith('=') ? 1 : 0;
    return Math.max(0, Math.floor((clean.length * 3) / 4) - pad);
  }
  try {
    return utf8Length(decodeURIComponent(payload));
  } catch {
    return utf8Length(payload);
  }
}

const textOf = (el: XElement): string =>
  el.children.map((c) => (c.type === 'text' || c.type === 'cdata' ? c.value : c.type === 'element' ? textOf(c) : '')).join('');

export function inspectSvg(text: string): SvgInspection {
  const doc = parseXml(text);
  const root = doc.root;
  if (localName(root.name) !== 'svg') throw new Error(`This is not an SVG file: its root element is <${root.name}>.`);

  const counts = new Map<string, number>();
  const ids: string[] = [];
  const colours = new Map<string, number>();
  const fonts: string[] = [];
  const images: SvgImage[] = [];
  const risks: SvgRisk[] = [];
  const editors = editorPrefixes(root);
  const part = { comments: 0, metadata: 0, images: 0, styleImages: 0, paths: 0, styles: 0, whitespace: 0 };

  const addColour = (raw: string) => {
    const c = normalizeColour(decodeEntities(raw));
    if (c) colours.set(c, (colours.get(c) ?? 0) + 1);
  };
  const addFonts = (raw: string) => {
    for (const f of decodeEntities(raw).split(',')) {
      const name = f.trim().replace(/^(['"])(.*)\1$/, '$2').trim();
      if (name && !fonts.includes(name)) fonts.push(name);
    }
  };
  const readCss = (css: string) => {
    for (const m of css.matchAll(STYLE_PAINT)) addColour(m[2]!);
    for (const m of css.matchAll(STYLE_FONT)) addFonts(m[1]!);
    for (const m of css.matchAll(CSS_URL)) {
      const url = (m[2] ?? m[4] ?? '').trim();
      if (url.startsWith('data:')) {
        part.images += utf8Length(url);
        part.styleImages += utf8Length(url);
      }
      else if (url && !url.startsWith('#')) risks.push({ kind: 'external', detail: url });
    }
  };

  const visitNodes = (nodes: XNode[], inText: boolean) => {
    for (const node of nodes) {
      if (node.type === 'comment') part.comments += utf8Length(serializeNode(node));
      else if (node.type === 'text' && !inText && node.value.trim() === '') part.whitespace += utf8Length(node.value);
      else if (node.type === 'element') visit(node, inText);
    }
  };

  const visit = (el: XElement, inText: boolean) => {
    const local = localName(el.name);
    const prefix = prefixOf(el.name);
    if (local === 'metadata' || (prefix && editors.has(prefix))) {
      part.metadata += utf8Length(serializeNode(el));
      return;
    }
    counts.set(el.name, (counts.get(el.name) ?? 0) + 1);

    for (const a of el.attrs) {
      const aPrefix = prefixOf(a.name);
      if ((aPrefix && editors.has(aPrefix)) || (a.name.startsWith('xmlns:') && editors.has(a.name.slice(6)))) {
        part.metadata += utf8Length(` ${a.name}="${a.value}"`);
        continue;
      }
      const value = decodeEntities(a.value);
      if (a.name === 'id') ids.push(value);
      else if (PAINT_ATTRS.has(a.name)) addColour(a.value);
      else if (a.name === 'font-family') addFonts(a.value);
      else if (a.name === 'style') {
        part.styles += utf8Length(a.value);
        readCss(value);
      } else if (a.name === 'd' || a.name === 'points') part.paths += utf8Length(a.value);
      else if (/^on/i.test(a.name)) risks.push({ kind: 'handler', detail: `${a.name} on <${el.name}>` });
      else if (a.name === 'href' || a.name === 'xlink:href') {
        const href = value.trim();
        if (href.startsWith('data:')) {
          part.images += utf8Length(a.value);
          if (local === 'image' || local === 'feImage') {
            const comma = href.indexOf(',');
            const head = href.slice(5, comma < 0 ? undefined : comma);
            const mime = head.split(';')[0] || null;
            images.push({ embedded: true, mime, bytes: dataBytes(href), href: `data:${head},…` });
          }
        } else if (/^\s*javascript:/i.test(href)) {
          risks.push({ kind: 'script', detail: `javascript: link on <${el.name}>` });
        } else if (href && !href.startsWith('#')) {
          if (local === 'a') risks.push({ kind: 'link', detail: href.slice(0, 200) });
          else risks.push({ kind: 'external', detail: href.slice(0, 200) });
          if (local === 'image' || local === 'feImage') images.push({ embedded: false, mime: null, bytes: 0, href: href.slice(0, 200) });
        }
      }
    }

    if (local === 'script') risks.push({ kind: 'script', detail: '<script> element' });
    if (local === 'foreignObject') risks.push({ kind: 'foreignObject', detail: '<foreignObject> holds HTML' });
    if (local === 'style') {
      const css = textOf(el);
      part.styles += utf8Length(css);
      readCss(css);
      // The style's own text is counted above; only nested elements remain.
      for (const c of el.children) if (c.type === 'element') visit(c, true);
      return;
    }
    visitNodes(el.children, inText || TEXT_ELEMENTS.has(local));
  };

  visitNodes(doc.children, false);

  const bytes = utf8Length(text);
  // An image inside CSS is in both totals; it counts once, as an image.
  const named: { label: string; bytes: number }[] = [
    { label: 'Embedded images', bytes: part.images },
    { label: 'Path data', bytes: part.paths },
    { label: 'Styles', bytes: Math.max(0, part.styles - part.styleImages) },
    { label: 'Metadata and editor data', bytes: part.metadata },
    { label: 'Comments', bytes: part.comments },
    { label: 'Whitespace between tags', bytes: part.whitespace },
  ];
  const known = named.reduce((n, p) => n + p.bytes, 0);
  const breakdown = [...named, { label: 'Tags and other markup', bytes: Math.max(0, bytes - known) }]
    .filter((p) => p.bytes > 0)
    .sort((a, b) => b.bytes - a.bytes);
  // Rounding in the estimate above must not leave the total short or over.
  const drift = bytes - breakdown.reduce((n, p) => n + p.bytes, 0);
  if (drift !== 0 && breakdown.length) breakdown[breakdown.length - 1]!.bytes += drift;

  const titleEl = root.children.find((c): c is XElement => c.type === 'element' && localName(c.name) === 'title');
  return {
    bytes,
    width: getAttr(root, 'width') ?? null,
    height: getAttr(root, 'height') ?? null,
    viewBox: getAttr(root, 'viewBox') ?? null,
    size: intrinsicSize({ width: getAttr(root, 'width'), height: getAttr(root, 'height'), viewBox: getAttr(root, 'viewBox') }),
    title: titleEl ? decodeEntities(textOf(titleEl)).trim() || null : null,
    elements: [...counts.values()].reduce((n, c) => n + c, 0),
    counts: [...counts].map(([name, count]) => ({ name, count })).sort((a, b) => b.count - a.count || a.name.localeCompare(b.name)),
    ids,
    colours: [...colours].map(([value, count]) => ({ value, count })).sort((a, b) => b.count - a.count),
    fonts,
    images,
    risks,
    breakdown,
  };
}
