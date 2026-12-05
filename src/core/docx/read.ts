/**
 * A Word .docx file read into the block tree the PDF layout draws.
 *
 * A .docx is a ZIP of XML parts. This reads word/document.xml and the three
 * parts that give it meaning: styles.xml (which paragraph is a heading),
 * numbering.xml (which list is numbered, and from what) and the relationships
 * file (where a link points, which file a picture is). It maps what a reader of
 * the document would call its content: headings, paragraphs with bold, italic
 * and links, lists, tables and pictures.
 *
 * It is not a Word layout engine and does not pretend to be. Fonts, colours,
 * columns, spacing and exact positions are not carried; the PDF is set in the
 * same clean style as the Markdown tool. What the file holds that the PDF will
 * not show at all (headers, footnotes, comments, text boxes) is listed in
 * `notes` by looking for it, so the page can say so rather than drop it quietly.
 *
 * Everything here is plain objects and runs in a worker: the XML reader is
 * core/svg/xml, because DOMParser does not exist in workers.
 */
import { bytesSource, extractEntry, listArchive, ZipError, type ArchiveEntry } from '../archive/unzip';
import { parseXml, decodeEntities, getAttr, localName, type XElement, type XNode } from '../svg/xml';
import type { Span } from '../markdown/parse';
import type { PdfBlock } from '../markdown/pdf';

export class DocxError extends Error {}

export interface DocxContent {
  blocks: PdfBlock[];
  /** Pictures that are in the document but cannot be drawn: EMF, WMF, GIF, TIFF, SVG, or missing. */
  skippedPictures: number;
  /** Kinds of content the file has that the PDF does not carry, in a fixed order. */
  notes: string[];
  /** The first heading's text, for the PDF's metadata; empty when there is none. */
  title: string;
}

const NOT_DOCX = 'This is not a Word .docx file. Open it in Word, LibreOffice or Google Docs and save it as .docx, then try again.';
const OLE =
  'This file is password-protected, or an old .doc file (the format Word used before 2007). Both look the same from outside. Remove the password, or open it in Word or LibreOffice and save it as .docx, then try again.';
const DAMAGED = 'This Word file is damaged: its main document could not be read.';

/** Twelve thousand seven hundred EMU (English Metric Units) make one point. */
const EMU_PER_PT = 12700;
/** More than any document's text and pictures; a ZIP that claims more is refused before unpacking. */
const UNPACK_LIMIT = 400 * 1024 * 1024;

/* ----------------------------------------------------------------- helpers */

const kids = (el: XElement): XElement[] => el.children.filter((c): c is XElement => c.type === 'element');
const child = (el: XElement | undefined, name: string): XElement | undefined => el && kids(el).find((c) => localName(c.name) === name);
/** An attribute by local name, so w:val and a prefix-free val both match. */
function attr(el: XElement | undefined, name: string): string | undefined {
  if (!el) return undefined;
  const hit = el.attrs.find((a) => localName(a.name) === name);
  return hit ? decodeEntities(hit.value) : undefined;
}
const val = (el: XElement | undefined) => attr(el, 'val');

/** An on/off property: present means on, unless its value says off. */
function toggle(el: XElement | undefined): boolean | undefined {
  if (!el) return undefined;
  const v = val(el);
  return !(v === '0' || v === 'false' || v === 'off');
}

function anyDescendant(el: XElement, names: ReadonlySet<string>): boolean {
  if (names.has(localName(el.name))) return true;
  return kids(el).some((c) => anyDescendant(c, names));
}

function textOf(nodes: XNode[]): string {
  let out = '';
  for (const n of nodes) if (n.type === 'text' || n.type === 'cdata') out += n.type === 'text' ? decodeEntities(n.value) : n.value;
  return out;
}

/* ------------------------------------------------------------------ styles */

interface StyleInfo {
  name: string;
  basedOn?: string;
  outline?: number;
  bold?: boolean;
  italic?: boolean;
  numId?: string;
  ilvl?: number;
}

function readStyles(root: XElement | undefined): Map<string, StyleInfo> {
  const out = new Map<string, StyleInfo>();
  if (!root) return out;
  for (const s of kids(root)) {
    if (localName(s.name) !== 'style') continue;
    const id = attr(s, 'styleId');
    if (!id) continue;
    const ppr = child(s, 'pPr');
    const rpr = child(s, 'rPr');
    const numPr = child(ppr, 'numPr');
    const outline = val(child(ppr, 'outlineLvl'));
    out.set(id, {
      name: (val(child(s, 'name')) ?? '').toLowerCase(),
      basedOn: val(child(s, 'basedOn')),
      outline: outline === undefined ? undefined : Number(outline),
      bold: toggle(child(rpr, 'b')),
      italic: toggle(child(rpr, 'i')),
      numId: val(child(numPr, 'numId')),
      ilvl: numPr && val(child(numPr, 'ilvl')) !== undefined ? Number(val(child(numPr, 'ilvl'))) : undefined,
    });
  }
  return out;
}

/** The first value `pick` finds walking up a style's basedOn chain. */
function inherit<T>(styles: Map<string, StyleInfo>, id: string | undefined, pick: (s: StyleInfo) => T | undefined): T | undefined {
  const seen = new Set<string>();
  while (id && !seen.has(id)) {
    seen.add(id);
    const s = styles.get(id);
    if (!s) return undefined;
    const v = pick(s);
    if (v !== undefined) return v;
    id = s.basedOn;
  }
  return undefined;
}

function headingLevel(styles: Map<string, StyleInfo>, styleId: string | undefined, ownOutline: number | undefined): 1 | 2 | 3 | 4 | 5 | 6 | null {
  const byName = inherit(styles, styleId, (s) => {
    if (s.name === 'title') return 1;
    const m = /^heading ([1-6])$/.exec(s.name);
    return m ? Number(m[1]) : undefined;
  });
  // Outline level 9 is "body text"; 0 to 5 are headings 1 to 6.
  const outline = ownOutline ?? inherit(styles, styleId, (s) => s.outline);
  const level = byName ?? (outline !== undefined && outline >= 0 && outline <= 5 ? outline + 1 : undefined);
  return (level as 1 | 2 | 3 | 4 | 5 | 6 | undefined) ?? null;
}

/* --------------------------------------------------------------- numbering */

interface Level {
  ordered: boolean;
  start: number;
}

interface Numbering {
  level(numId: string, ilvl: number): Level;
}

function readNumbering(root: XElement | undefined): Numbering {
  const abstract = new Map<string, Map<number, Level>>();
  const nums = new Map<string, { abstractId: string; starts: Map<number, number> }>();
  if (root) {
    for (const el of kids(root)) {
      const name = localName(el.name);
      if (name === 'abstractNum') {
        const levels = new Map<number, Level>();
        for (const lvl of kids(el)) {
          if (localName(lvl.name) !== 'lvl') continue;
          const fmt = val(child(lvl, 'numFmt')) ?? 'decimal';
          levels.set(Number(attr(lvl, 'ilvl') ?? 0), {
            ordered: fmt !== 'bullet' && fmt !== 'none',
            start: Number(val(child(lvl, 'start')) ?? 1),
          });
        }
        abstract.set(attr(el, 'abstractNumId') ?? '', levels);
      } else if (name === 'num') {
        const starts = new Map<number, number>();
        for (const o of kids(el)) {
          const start = val(child(o, 'startOverride'));
          if (localName(o.name) === 'lvlOverride' && start !== undefined) starts.set(Number(attr(o, 'ilvl') ?? 0), Number(start));
        }
        nums.set(attr(el, 'numId') ?? '', { abstractId: val(child(el, 'abstractNumId')) ?? '', starts });
      }
    }
  }
  return {
    level(numId, ilvl) {
      const num = nums.get(numId);
      const base = num ? abstract.get(num.abstractId)?.get(ilvl) : undefined;
      // A list whose numbering part is missing still reads as a list; a bullet
      // claims less than a number that might be wrong.
      const level = base ?? { ordered: false, start: 1 };
      const override = num?.starts.get(ilvl);
      return override === undefined ? level : { ...level, start: override };
    },
  };
}

/* ------------------------------------------------------------------- notes */

const NOTE_ORDER = ['Headers and footers', 'Footnotes', 'Endnotes', 'Comments', 'Text boxes', 'Equations', 'Charts', 'SmartArt'] as const;
const NOTE_FOR: Record<string, (typeof NOTE_ORDER)[number]> = {
  headerReference: 'Headers and footers',
  footerReference: 'Headers and footers',
  footnoteReference: 'Footnotes',
  endnoteReference: 'Endnotes',
  commentReference: 'Comments',
  txbxContent: 'Text boxes',
  oMath: 'Equations',
  oMathPara: 'Equations',
  chart: 'Charts',
  relIds: 'SmartArt',
};

function findNotes(root: XElement): string[] {
  const found = new Set<string>();
  const visit = (el: XElement) => {
    const note = NOTE_FOR[localName(el.name)];
    if (note) found.add(note);
    for (const c of kids(el)) visit(c);
  };
  visit(root);
  return NOTE_ORDER.filter((n) => found.has(n));
}

/* --------------------------------------------------------------- converter */

/** A piece of a paragraph in reading order. */
type Piece = { kind: 'span'; span: Span } | { kind: 'image'; block: PdfBlock } | { kind: 'pagebreak' };

interface Ctx {
  styles: Map<string, StyleInfo>;
  numbering: Numbering;
  rels: Map<string, string>;
  media: Map<string, Uint8Array>;
  skipped: number;
}

/** Only links a reader can follow safely; javascript: and file: targets are dropped. */
function safeHref(target: string | undefined): string | undefined {
  return target && /^(https?:|mailto:)/i.test(target.trim()) ? target.trim() : undefined;
}

/** Word writes media paths relative to word/, or absolute from the package root. */
function mediaPath(target: string): string {
  if (target.startsWith('/')) return target.slice(1);
  const parts = ['word'];
  for (const seg of target.split('/')) {
    if (seg === '..') parts.pop();
    else if (seg && seg !== '.') parts.push(seg);
  }
  return parts.join('/');
}

function formatOf(bytes: Uint8Array): 'png' | 'jpeg' | null {
  if (bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47) return 'png';
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return 'jpeg';
  return null;
}

function picture(ctx: Ctx, drawing: XElement): PdfBlock | null {
  let blip: XElement | undefined;
  let extent: XElement | undefined;
  const visit = (el: XElement) => {
    const name = localName(el.name);
    if (name === 'blip' && !blip) blip = el;
    else if (name === 'extent' && !extent) extent = el;
    for (const c of kids(el)) visit(c);
  };
  visit(drawing);
  // A drawing with no picture in it is a shape, chart or text box; those are
  // noted elsewhere, not counted as a picture.
  if (!blip) return null;
  const id = attr(blip, 'embed');
  const target = id ? ctx.rels.get(id) : undefined;
  const bytes = target ? ctx.media.get(mediaPath(target)) : undefined;
  const format = bytes ? formatOf(bytes) : null;
  const cx = Number(attr(extent, 'cx'));
  const cy = Number(attr(extent, 'cy'));
  if (!bytes || !format || !(cx > 0) || !(cy > 0)) {
    ctx.skipped++;
    return null;
  }
  return { kind: 'image', bytes, format, width: cx / EMU_PER_PT, height: cy / EMU_PER_PT };
}

/** Everything a paragraph says, in order: runs inside links, insertions, fields and content controls included. */
function pieces(ctx: Ctx, el: XElement, href: string | undefined, out: Piece[]): void {
  for (const c of kids(el)) {
    switch (localName(c.name)) {
      case 'r':
        run(ctx, c, href, out);
        break;
      case 'hyperlink':
        pieces(ctx, c, href ?? safeHref(ctx.rels.get(attr(c, 'id') ?? '')), out);
        break;
      // Tracked deletions and the source of a move are not the document's text.
      case 'del':
      case 'moveFrom':
      case 'pPr':
        break;
      case 'sdt':
        pieces(ctx, child(c, 'sdtContent') ?? c, href, out);
        break;
      default:
        // ins, moveTo, fldSimple (its runs are the result), smartTag, customXml.
        pieces(ctx, c, href, out);
    }
  }
}

function run(ctx: Ctx, r: XElement, href: string | undefined, out: Piece[]): void {
  const rpr = child(r, 'rPr');
  if (toggle(child(rpr, 'vanish'))) return;
  const rStyle = val(child(rpr, 'rStyle'));
  const bold = toggle(child(rpr, 'b')) ?? inherit(ctx.styles, rStyle, (s) => s.bold) ?? false;
  const italic = toggle(child(rpr, 'i')) ?? inherit(ctx.styles, rStyle, (s) => s.italic) ?? false;
  const text = (t: string) => {
    const span: Span = { text: t };
    if (bold) span.bold = true;
    if (italic) span.italic = true;
    if (href) span.href = href;
    out.push({ kind: 'span', span });
  };
  for (const c of kids(r)) {
    switch (localName(c.name)) {
      case 't':
        text(textOf(c.children));
        break;
      case 'tab':
      case 'cr':
        text(' ');
        break;
      case 'br':
        if (attr(c, 'type') === 'page') out.push({ kind: 'pagebreak' });
        else text(' ');
        break;
      case 'noBreakHyphen':
        text('-');
        break;
      case 'drawing': {
        const img = picture(ctx, c);
        if (img) out.push({ kind: 'image', block: img });
        break;
      }
      case 'AlternateContent': {
        // Word writes a modern copy (Choice) and an old VML copy (Fallback) of
        // the same object; reading both would draw it twice.
        const choice = child(c, 'Choice');
        const drawing = choice && kids(choice).find((k) => localName(k.name) === 'drawing');
        const img = drawing ? picture(ctx, drawing) : null;
        if (img) out.push({ kind: 'image', block: img });
        break;
      }
      case 'pict':
        // An old VML picture. Its size is in CSS-like style strings and it is
        // rare in files saved since 2010, so it is counted rather than guessed at.
        if (anyDescendant(c, new Set(['imagedata']))) ctx.skipped++;
        break;
    }
  }
}

/** Adjacent runs with the same style become one span, so a word Word split in two stays one word. */
function merge(spans: Span[]): Span[] {
  const out: Span[] = [];
  for (const s of spans) {
    const last = out[out.length - 1];
    if (last && !!last.bold === !!s.bold && !!last.italic === !!s.italic && last.href === s.href) last.text += s.text;
    else out.push({ ...s });
  }
  return out;
}

const hasText = (spans: Span[]) => spans.some((s) => s.text.trim() !== '');

/** A paragraph split at its pictures and page breaks, as text spans plus what follows them. */
function segments(list: Piece[]): { spans: Span[]; after: PdfBlock[] }[] {
  const out: { spans: Span[]; after: PdfBlock[] }[] = [{ spans: [], after: [] }];
  for (const p of list) {
    const cur = out[out.length - 1]!;
    if (p.kind === 'span') {
      if (cur.after.length) out.push({ spans: [p.span], after: [] });
      else cur.spans.push(p.span);
    } else cur.after.push(p.kind === 'image' ? p.block : { kind: 'pagebreak' });
  }
  return out.map((s) => ({ spans: merge(s.spans), after: s.after }));
}

interface ListItem {
  ilvl: number;
  numId: string;
  start: number;
  ordered: boolean;
  spans: Span[];
}

/** Nested list blocks from a flat run of list paragraphs, each with its level. */
function buildList(items: ListItem[], from: number, level: number): { block: Extract<PdfBlock, { kind: 'list' }>; next: number } {
  const first = items[from]!;
  const block: Extract<PdfBlock, { kind: 'list' }> = { kind: 'list', ordered: first.ordered, start: first.start, items: [] };
  let i = from;
  while (i < items.length) {
    const item = items[i]!;
    if (item.ilvl < level) break;
    if (item.ilvl === level) {
      block.items.push([{ kind: 'paragraph', spans: item.spans }]);
      i++;
    } else {
      // A deeper item hangs off the item before it; one with nothing before it
      // (a list that opens at level 2) gets an empty item to hang from.
      if (!block.items.length) block.items.push([]);
      const nested = buildList(items, i, item.ilvl);
      block.items[block.items.length - 1]!.push(nested.block);
      i = nested.next;
    }
  }
  return { block, next: i };
}

function convertBody(ctx: Ctx, body: XElement): PdfBlock[] {
  const out: PdfBlock[] = [];
  let list: ListItem[] = [];
  /** Word's own counters, so a list interrupted by a paragraph carries on from 3 rather than restarting at 1. */
  const counters = new Map<string, number>();

  const flushList = () => {
    let i = 0;
    while (i < list.length) {
      const level = Math.min(...list.slice(i).map((l) => l.ilvl));
      const built = buildList(list, i, level);
      out.push(built.block);
      i = built.next;
    }
    list = [];
  };

  const paragraph = (p: XElement) => {
    const ppr = child(p, 'pPr');
    const styleId = val(child(ppr, 'pStyle'));
    const ownOutline = val(child(ppr, 'outlineLvl'));
    const level = headingLevel(ctx.styles, styleId, ownOutline === undefined ? undefined : Number(ownOutline));
    const numPr = child(ppr, 'numPr');
    const numId = val(child(numPr, 'numId')) ?? inherit(ctx.styles, styleId, (s) => s.numId);
    const ilvl = Number(val(child(numPr, 'ilvl')) ?? inherit(ctx.styles, styleId, (s) => s.ilvl) ?? 0);

    const found: Piece[] = [];
    if (toggle(child(ppr, 'pageBreakBefore'))) found.push({ kind: 'pagebreak' });
    pieces(ctx, p, undefined, found);
    const segs = segments(found);

    if (level === null && numId && numId !== '0' && hasText(segs[0]!.spans)) {
      const { ordered, start } = ctx.numbering.level(numId, ilvl);
      const key = `${numId}:${ilvl}`;
      const n = (counters.get(key) ?? start - 1) + 1;
      counters.set(key, n);
      // A new item at one level restarts the levels below it, as in Word.
      for (const k of [...counters.keys()]) {
        const [id, l] = k.split(':');
        if (id === numId && Number(l) > ilvl) counters.delete(k);
      }
      if (list.length && list[0]!.numId !== numId && ilvl <= list[0]!.ilvl) flushList();
      list.push({ ilvl, numId, start: n, ordered, spans: segs[0]!.spans });
      const rest = [...segs[0]!.after, ...segs.slice(1).flatMap((s) => [...(hasText(s.spans) ? [{ kind: 'paragraph', spans: s.spans } as PdfBlock] : []), ...s.after])];
      if (rest.length) {
        flushList();
        out.push(...rest);
      }
      return;
    }

    flushList();
    for (const seg of segs) {
      if (hasText(seg.spans)) out.push(level ? { kind: 'heading', level, spans: seg.spans } : { kind: 'paragraph', spans: seg.spans });
      out.push(...seg.after);
    }
  };

  const table = (tbl: XElement) => {
    flushList();
    const rows: Span[][][] = [];
    const pictures: PdfBlock[] = [];
    for (const tr of kids(tbl)) {
      if (localName(tr.name) !== 'tr') continue;
      const row: Span[][] = [];
      for (const tc of cellsOf(tr)) {
        const tcPr = child(tc, 'tcPr');
        const vMerge = child(tcPr, 'vMerge');
        const continued = vMerge !== undefined && val(vMerge) !== 'restart';
        const span = Number(val(child(tcPr, 'gridSpan')) ?? 1);
        let spans: Span[] = [];
        if (!continued) {
          // A cell holds paragraphs (and sometimes a whole table); in a PDF
          // table cell they run on as one line of text, separated by spaces.
          const flat: Span[] = [];
          flatten(convertBody(ctx, tc), flat, pictures);
          spans = merge(flat);
        }
        row.push(spans);
        for (let k = 1; k < span; k++) row.push([]);
      }
      rows.push(row);
    }
    if (!rows.length) return;
    const cols = Math.max(...rows.map((r) => r.length));
    for (const r of rows) while (r.length < cols) r.push([]);
    out.push({ kind: 'table', align: Array(cols).fill('left'), header: rows[0]!, rows: rows.slice(1) });
    // A PDF table cell here holds text only, so its pictures follow the table.
    out.push(...pictures);
  };

  for (const el of kids(body)) {
    switch (localName(el.name)) {
      case 'p':
        paragraph(el);
        break;
      case 'tbl':
        table(el);
        break;
      case 'sdt':
        out.push(...flushAnd(flushList, () => convertBody(ctx, child(el, 'sdtContent') ?? el)));
        break;
      case 'customXml':
        out.push(...flushAnd(flushList, () => convertBody(ctx, el)));
        break;
    }
  }
  flushList();
  return out;
}

/** Cells of a row, including those wrapped in content controls. */
function cellsOf(tr: XElement): XElement[] {
  const out: XElement[] = [];
  for (const c of kids(tr)) {
    const name = localName(c.name);
    if (name === 'tc') out.push(c);
    else if (name === 'sdt' || name === 'customXml') out.push(...cellsOf(child(c, 'sdtContent') ?? c));
  }
  return out;
}

function flushAnd(flush: () => void, then: () => PdfBlock[]): PdfBlock[] {
  flush();
  return then();
}

function flatten(blocks: PdfBlock[], spans: Span[], pictures: PdfBlock[]): void {
  for (const b of blocks) {
    let add: Span[] = [];
    if (b.kind === 'heading' || b.kind === 'paragraph') add = b.spans;
    else if (b.kind === 'image') pictures.push(b);
    else if (b.kind === 'list') b.items.forEach((item) => flatten(item, spans, pictures));
    else if (b.kind === 'table') [b.header, ...b.rows].forEach((row) => row.forEach((cell) => cell.length && flatten([{ kind: 'paragraph', spans: cell }], spans, pictures)));
    if (add.length) {
      if (spans.length) spans.push({ text: ' ' });
      spans.push(...add);
    }
  }
}

/* ------------------------------------------------------------------- entry */

function xml(bytes: Uint8Array | undefined): XElement | undefined {
  if (!bytes) return undefined;
  return parseXml(new TextDecoder().decode(bytes)).root;
}

function readRels(root: XElement | undefined): Map<string, string> {
  const out = new Map<string, string>();
  if (!root) return out;
  for (const r of kids(root)) {
    const id = getAttr(r, 'Id');
    const target = getAttr(r, 'Target');
    if (id && target !== undefined) out.set(id, decodeEntities(target));
  }
  return out;
}

const WANTED = new Set(['word/document.xml', 'word/styles.xml', 'word/numbering.xml', 'word/_rels/document.xml.rels']);

export async function readDocx(bytes: Uint8Array): Promise<DocxContent> {
  if (bytes[0] === 0xd0 && bytes[1] === 0xcf && bytes[2] === 0x11 && bytes[3] === 0xe0) throw new DocxError(OLE);
  if (bytes[0] !== 0x50 || bytes[1] !== 0x4b) throw new DocxError(NOT_DOCX);

  const src = bytesSource(bytes);
  let entries: ArchiveEntry[];
  try {
    entries = (await listArchive(src)).entries;
  } catch {
    throw new DocxError(NOT_DOCX);
  }
  const wanted = entries.filter((e) => !e.isDir && (WANTED.has(e.name) || e.name.startsWith('word/media/')));
  if (!wanted.some((e) => e.name === 'word/document.xml')) throw new DocxError(NOT_DOCX);
  if (wanted.reduce((n, e) => n + e.sizeBytes, 0) > UNPACK_LIMIT) {
    throw new DocxError('This Word file unpacks to more than this tool can hold in a tab. Split it into smaller documents first.');
  }

  const files = new Map<string, Uint8Array>();
  for (const e of wanted) {
    try {
      files.set(e.name, await extractEntry(src, e));
    } catch (err) {
      // A damaged picture costs one picture; a damaged document.xml costs everything.
      if (e.name === 'word/document.xml') throw new DocxError(err instanceof ZipError ? `${DAMAGED} ${err.message}` : DAMAGED);
    }
  }

  let doc: XElement;
  const optional = (name: string) => {
    try {
      return xml(files.get(name));
    } catch {
      return undefined;
    }
  };
  try {
    doc = xml(files.get('word/document.xml'))!;
  } catch {
    throw new DocxError(DAMAGED);
  }
  const body = child(doc, 'body');
  if (!body) throw new DocxError(DAMAGED);

  const media = new Map<string, Uint8Array>();
  for (const [name, b] of files) if (name.startsWith('word/media/')) media.set(name, b);
  const ctx: Ctx = {
    styles: readStyles(optional('word/styles.xml')),
    numbering: readNumbering(optional('word/numbering.xml')),
    rels: readRels(optional('word/_rels/document.xml.rels')),
    media,
    skipped: 0,
  };

  const blocks = convertBody(ctx, body);
  const first = blocks.find((b) => b.kind === 'heading');
  return {
    blocks,
    skippedPictures: ctx.skipped,
    notes: findNotes(doc),
    title: first && first.kind === 'heading' ? first.spans.map((s) => s.text).join('').trim() : '',
  };
}
