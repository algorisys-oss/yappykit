/**
 * Make an SVG smaller without changing what it draws.
 *
 * Every step here is one that cannot change the picture, or is skipped where
 * it might. That rules out the aggressive moves a full optimiser makes
 * (merging paths, converting shapes, rewriting transforms), and accepts a
 * smaller saving for it. Where a step meets something it cannot reason about
 * (a script that might look ids up, a scaling transform that magnifies
 * rounding, units that are fractions of a bounding box) it leaves it alone.
 *
 * Works on the plain tree from ./xml, so it runs in a worker.
 */
import { decodeEntities, localName, parseXml, serializeXml, type XElement, type XNode } from './xml';
import { editorPrefixes, prefixOf, utf8Length } from './inspect';

export interface OptimizeOptions {
  /** Decimal places for coordinates, or null to keep every number exactly. */
  precision: number | null;
}

export interface OptimizeResult {
  output: string;
  before: number;
  after: number;
  changes: { label: string; count: number }[];
}

/** How much a drawing can lose to rounding: "invisible" keeps error under 1/10000 of its size. */
export type Detail = 'invisible' | 'small';

export function decimalsFor(drawingSize: number | null, detail: Detail): number {
  if (!drawingSize || drawingSize <= 0) return detail === 'invisible' ? 3 : 2;
  const tolerance = drawingSize / (detail === 'invisible' ? 10000 : 1000);
  return Math.min(6, Math.max(0, Math.ceil(-Math.log10(tolerance))));
}

// ---- numbers --------------------------------------------------------------

const NUMBER = /[-+]?(?:\d+\.?\d*|\.\d+)(?:[eE][-+]?\d+)?/y;

/** A number token written as short as it can be, at `precision` or exactly. */
function formatNumber(token: string, precision: number | null): string {
  if (precision === null) {
    if (/e/i.test(token)) return token.replace(/^\+/, '');
    const m = /^([-+]?)(\d*)(?:\.(\d*))?$/.exec(token)!;
    const int = m[2]!.replace(/^0+/, '');
    const frac = (m[3] ?? '').replace(/0+$/, '');
    if (!int && !frac) return '0';
    return `${m[1] === '-' ? '-' : ''}${int}${frac ? `.${frac}` : ''}`;
  }
  const r = Number(Number(token).toFixed(precision));
  if (r === 0) return '0';
  return String(r).replace(/^(-?)0\./, '$1.');
}

const decimalsOf = (token: string): number => {
  const m = /\.(\d+)/.exec(token);
  return m && !/e/i.test(token) ? m[1]!.length : 0;
};

/** Round only the numbers that carry more decimals than asked, leaving every other character as it was. */
function roundTokens(value: string, precision: number): string {
  return value.replace(/[-+]?(?:\d+\.\d+|\.\d+)(?![\d.eE])/g, (t) => (decimalsOf(t) > precision ? formatNumber(t, precision) : t));
}

const PARAMS: Record<string, number> = { m: 2, l: 2, h: 1, v: 1, c: 6, s: 4, q: 4, t: 2, a: 7, z: 0 };

/**
 * Path data rewritten with the fewest separators. Null when the data does not
 * parse, so the caller keeps the original: a browser draws a broken path up
 * to the error, and a rewrite must not change where that is.
 */
export function minifyPath(d: string, precision: number | null): string | null {
  let i = 0;
  const n = d.length;
  const skip = () => {
    while (i < n && /[\s,]/.test(d[i]!)) i++;
  };
  let out = '';
  let prev = '';
  const emit = (s: string) => {
    if (prev && !/[a-zA-Z]$/.test(prev) && !(s[0] === '-' || (s[0] === '.' && prev.includes('.') && !/e/i.test(prev)))) out += ' ';
    out += s;
    prev = s;
  };

  skip();
  while (i < n) {
    const cmd = d[i]!;
    const count = PARAMS[cmd.toLowerCase()];
    if (count === undefined) return null;
    i++;
    out += cmd;
    prev = cmd;
    if (count === 0) {
      skip();
      continue;
    }
    let args = 0;
    for (;;) {
      skip();
      if (i >= n || /[a-zA-Z]/.test(d[i]!)) break;
      const slot = args % count;
      if (count === 7 && (slot === 3 || slot === 4)) {
        // Arc flags are one character each and may be written run together
        // ("a5 5 0 01.5 2"): read as a number, "01.5" would swallow both.
        const f = d[i];
        if (f !== '0' && f !== '1') return null;
        i++;
        emit(f);
      } else {
        NUMBER.lastIndex = i;
        const m = NUMBER.exec(d);
        if (!m) return null;
        i += m[0].length;
        emit(formatNumber(m[0], precision));
      }
      args++;
    }
    if (args === 0 || args % count !== 0) return null;
  }
  return out;
}

// ---- colours --------------------------------------------------------------

const PAINT_ATTRS = new Set(['fill', 'stroke', 'stop-color', 'flood-color', 'lighting-color', 'color', 'solid-color']);
const PAINT_DECL = /((?:^|[;{\s])(?:fill|stroke|stop-color|flood-color|lighting-color|color|solid-color)\s*:\s*)([^;}!]+?)(\s*(?:!important)?\s*(?:[;}]|$))/gi;

export function shortenColour(value: string): string {
  const v = value.trim();
  const rgb = /^rgb\(\s*(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})\s*\)$/i.exec(v);
  let hex: string | null = null;
  if (rgb) {
    const parts = [rgb[1], rgb[2], rgb[3]].map(Number);
    if (parts.some((p) => p > 255)) return value;
    hex = parts.map((p) => p.toString(16).padStart(2, '0')).join('');
  } else if (/^#[0-9a-f]{6}$/i.test(v)) hex = v.slice(1).toLowerCase();
  else if (/^#[0-9a-f]{3}$/i.test(v)) return v.toLowerCase();
  if (!hex) return value;
  if (hex[0] === hex[1] && hex[2] === hex[3] && hex[4] === hex[5]) return `#${hex[0]}${hex[2]}${hex[4]}`;
  return `#${hex}`;
}

const shortenCss = (css: string): string => css.replace(PAINT_DECL, (_, head: string, value: string, tail: string) => head + shortenColour(value) + tail);

// ---- the pass -------------------------------------------------------------

const GEOMETRY = new Set(['x', 'y', 'x1', 'y1', 'x2', 'y2', 'cx', 'cy', 'r', 'rx', 'ry', 'width', 'height', 'dx', 'dy', 'stroke-width', 'points']);
/** Their coordinates may be fractions of a bounding box or of their own viewBox, where a drawing-sized precision is wrong. */
const OWN_UNITS = new Set(['linearGradient', 'radialGradient', 'pattern', 'clipPath', 'mask', 'marker', 'symbol', 'filter']);
const TEXT_ELEMENTS = new Set(['text', 'tspan', 'textPath', 'style', 'script', 'title', 'desc']);
const PLAIN_TRANSLATE = /^\s*translate\(\s*[-+.\deE]+(?:[\s,]+[-+.\deE]+)?\s*\)\s*$/;

export function optimizeSvg(text: string, options: OptimizeOptions): OptimizeResult {
  const doc = parseXml(text);
  const root = doc.root;
  const tally = new Map<string, number>();
  const note = (label: string, by = 1) => tally.set(label, (tally.get(label) ?? 0) + by);
  const editors = editorPrefixes(root);
  const isEditor = (name: string) => {
    const p = prefixOf(name);
    return p !== null && editors.has(p);
  };

  // Prolog: the XML declaration only names the encoding, and the output is
  // UTF-8, which is the default. A doctype that defines entities stays.
  doc.children = doc.children.filter((node) => {
    if (node.type === 'comment' && !node.value.startsWith('!')) return note('Comments removed'), false;
    if (node.type === 'pi' && /^xml\s/.test(node.value)) return false;
    if (node.type === 'doctype' && !node.value.includes('[')) return false;
    if (node.type === 'text') return false;
    return true;
  });

  const clean = (el: XElement, round: boolean) => {
    const local = localName(el.name);
    const transform = el.attrs.find((a) => a.name === 'transform')?.value;
    const scaled = transform !== undefined && !PLAIN_TRANSLATE.test(transform);
    const roundHere = round && !OWN_UNITS.has(local) && !scaled;

    el.attrs = el.attrs.filter((a) => {
      if (isEditor(a.name) || (a.name.startsWith('xmlns:') && editors.has(a.name.slice(6)))) return note('Editor data removed'), false;
      return true;
    });

    for (const a of el.attrs) {
      if (a.value.includes('&')) continue;
      if (PAINT_ATTRS.has(a.name)) {
        const s = shortenColour(a.value);
        if (s !== a.value) note('Colours shortened'), (a.value = s);
      } else if (a.name === 'style') {
        const s = shortenCss(a.value);
        if (s !== a.value) note('Colours shortened'), (a.value = s);
      } else if (a.name === 'd') {
        const p = minifyPath(a.value, roundHere ? options.precision : null);
        if (p !== null && p !== a.value) note('Paths rewritten'), (a.value = p);
      } else if (el !== root && roundHere && options.precision !== null && (GEOMETRY.has(a.name) || (a.name === 'transform' && !scaled))) {
        const s = roundTokens(a.value, options.precision);
        if (s !== a.value) note('Numbers rounded'), (a.value = s);
      }
    }

    const inText = TEXT_ELEMENTS.has(local);
    const kept: XNode[] = [];
    for (const c of el.children) {
      if (c.type === 'comment') {
        if (c.value.startsWith('!')) kept.push(c);
        else note('Comments removed');
      } else if (c.type === 'element') {
        if (localName(c.name) === 'metadata') {
          note('Metadata removed');
          continue;
        }
        if (isEditor(c.name)) {
          note('Editor data removed');
          continue;
        }
        clean(c, roundHere);
        const cl = localName(c.name);
        // An empty group with an id may be a hook for a script or a stylesheet
        // elsewhere; without one nothing can reach it.
        if ((cl === 'g' || cl === 'defs') && isEmpty(c) && !c.attrs.some((a) => a.name === 'id')) {
          if (cl === 'g') note('Empty groups removed');
          continue;
        }
        kept.push(c);
      } else if (c.type === 'text' && !inText && c.value.trim() === '') {
        // Whitespace between tags draws nothing outside text content.
      } else if (local === 'style' && (c.type === 'text' || c.type === 'cdata')) {
        const s = shortenCss(c.value);
        if (s !== c.value) note('Colours shortened');
        kept.push({ ...c, value: s });
      } else kept.push(c);
    }
    el.children = kept;
  };
  clean(root, true);

  removeUnusedDefs(root, note);
  removeUnusedNamespaces(root, note);

  const output = serializeXml(doc);
  return {
    output,
    before: utf8Length(text),
    after: utf8Length(output),
    changes: [...tally].map(([label, count]) => ({ label, count })),
  };
}

function isEmpty(el: XElement): boolean {
  return el.children.every((c) => c.type !== 'element' && !(c.type !== 'comment' && c.value.trim() !== ''));
}

function hasActiveContent(el: XElement): boolean {
  if (localName(el.name) === 'script' || el.attrs.some((a) => /^on/i.test(a.name))) return true;
  return el.children.some((c) => c.type === 'element' && hasActiveContent(c));
}

/** Every id the document points at: url(#x), href="#x", CSS #x, and animation timing "x.click". */
function references(el: XElement, into: Set<string>) {
  const add = (s: string) => {
    for (const m of s.matchAll(/#([^\s"'(),;#{}[\]>+~]+)/g)) {
      into.add(m[1]!);
      // "#a:hover" in CSS names a; "#a:b" in an href names a:b. Keep both.
      into.add(m[1]!.split(':')[0]!);
    }
  };
  for (const a of el.attrs) {
    const v = decodeEntities(a.value);
    add(v);
    if (a.name === 'begin' || a.name === 'end') for (const part of v.split(/[;\s+]+/)) into.add(part.split('.')[0]!);
  }
  for (const c of el.children) {
    if (c.type === 'element') references(c, into);
    else if ((c.type === 'text' || c.type === 'cdata') && localName(el.name) === 'style') add(c.value);
  }
}

function idsIn(el: XElement, into: string[] = []): string[] {
  const id = el.attrs.find((a) => a.name === 'id');
  if (id) into.push(decodeEntities(id.value));
  for (const c of el.children) if (c.type === 'element') idsIn(c, into);
  return into;
}

const NEVER_UNUSED = new Set(['style', 'script', 'title', 'desc']);

function removeUnusedDefs(root: XElement, note: (label: string) => void) {
  // A script can find an element by id at run time, and nothing static can
  // prove it will not, so a file with one keeps all its definitions.
  if (hasActiveContent(root)) return;
  for (;;) {
    const refs = new Set<string>();
    references(root, refs);
    let removed = false;
    const sweep = (el: XElement) => {
      if (localName(el.name) === 'defs') {
        el.children = el.children.filter((c) => {
          if (c.type !== 'element' || NEVER_UNUSED.has(localName(c.name))) return true;
          if (idsIn(c).some((id) => refs.has(id))) return true;
          note('Unused definitions removed');
          removed = true;
          return false;
        });
      }
      el.children = el.children.filter((c) => !(c.type === 'element' && localName(c.name) === 'defs' && isEmpty(c)));
      for (const c of el.children) if (c.type === 'element') sweep(c);
    };
    sweep(root);
    if (!removed) return;
  }
}

function removeUnusedNamespaces(root: XElement, note: (label: string) => void) {
  const used = new Set<string>();
  const collect = (el: XElement) => {
    const p = prefixOf(el.name);
    if (p) used.add(p);
    for (const a of el.attrs) {
      const ap = prefixOf(a.name);
      if (ap && ap !== 'xmlns') used.add(ap);
    }
    for (const c of el.children) if (c.type === 'element') collect(c);
  };
  collect(root);
  const strip = (el: XElement) => {
    el.attrs = el.attrs.filter((a) => {
      if (a.name.startsWith('xmlns:') && !used.has(a.name.slice(6))) return note('Unused namespace declarations removed'), false;
      return true;
    });
    for (const c of el.children) if (c.type === 'element') strip(c);
  };
  strip(root);
}
