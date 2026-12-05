/**
 * The PDF work behind the stamping and page-layout tools, done with pdf-lib.
 *
 * Two kinds of job, with two different costs:
 *
 *   - Stamps and boxes (page numbers, Bates, header and footer, date,
 *     watermark, margins, crop) change the pages IN PLACE. Text is added to
 *     the content, or a page box is moved; everything else in the file, its
 *     links, form fields, bookmarks and metadata, is left exactly as it was.
 *   - Re-layouts (resize, n-up, booklet) need new sheets. Each source page is
 *     embedded whole with embedPage, as a vector form, and drawn scaled. Text
 *     stays text and nothing is rasterised, but links and form fields do not
 *     come along, because they belong to the old page, not its drawing.
 *
 * Everything is placed in the VIEWER frame (see ./geometry), so a stamp on a
 * page saved with /Rotate or a CropBox lands upright and inside what shows.
 *
 * Text is drawn in Helvetica, one of the PDF standard fonts, so nothing is
 * embedded. Its WinAnsi character set covers Western European text only;
 * anything else is printed as "?" (business-doc/encode), and the page names
 * those characters before the visitor downloads.
 *
 * `only` asks for one output page alone, for the live preview, so a change to
 * the controls costs one page of work rather than the whole document.
 */
import { PDFArray, PDFDocument, StandardFonts, degrees, rgb, type PDFFont, type PDFPage, type PDFEmbeddedPage } from 'pdf-lib';
import { readPdf, PdfReadError, type ReadFailure } from '../merge';
import { printable } from '../../business-doc/encode';
import {
  normalizeRotation,
  visibleBox,
  viewerSize,
  anchorText,
  centredText,
  placeText,
  placeForm,
  fitInto,
  fitTurnedText,
  expandBox,
  insetBox,
  type Box,
  type Margins,
  type PageFrame,
  type Position,
} from './geometry';
import { numberLabel, numbering, batesLabel, fillTokens, type NumberFormat } from './labels';
import { resizePlan, nUpGrid, nUpCells, sheets, bookletOrder, bookletCells, marginsForPage, NUP_MARGIN, NUP_GAP, type PaperKey } from './layout';

export type StampJob =
  | { kind: 'page-numbers'; format: NumberFormat; position: Position; start: number; skipFirst: boolean }
  | { kind: 'bates'; prefix: string; digits: number; suffix: string; start: number; position: Position }
  | {
      kind: 'header-footer';
      header: [string, string, string];
      footer: [string, string, string];
      /** Already written out on the main thread, from the visitor's own clock. */
      date: string;
      title: string;
    }
  | { kind: 'add-date'; text: string; position: Position; firstOnly: boolean }
  | { kind: 'watermark'; text: string; diagonal: boolean; opacity: number; share: number }
  | { kind: 'margins'; margins: Margins; mirror: boolean }
  | { kind: 'resize'; paper: PaperKey }
  /** `pages` are 1-based. */
  | { kind: 'crop'; margins: Margins; pages: number[] }
  | { kind: 'n-up'; perSheet: number; paper: PaperKey; gap: boolean; border: boolean }
  | { kind: 'booklet'; paper: PaperKey };

export interface PageInfo {
  /** Displayed size in points, after the CropBox and /Rotate. */
  width: number;
  height: number;
  rotation: number;
}

export interface DocInfo {
  pageCount: number;
  title: string;
  pages: PageInfo[];
  /** Links, comments or form fields, which the re-layout tools cannot carry over. */
  annotated: boolean;
}

export interface JobResult {
  bytes: Uint8Array;
  /** Pages in the full output, even when only one was made. */
  pages: number;
}

/** Points from the displayed edge to a label: about 10 mm, inside most printers' margins. */
export const EDGE = 28;
export const LABEL_SIZE = 10;
export const HEADER_SIZE = 9;

function frameOf(page: PDFPage): PageFrame {
  return { box: visibleBox(page.getMediaBox(), page.getCropBox()), rotation: normalizeRotation(page.getRotation().angle) };
}

export async function inspectPdf(bytes: Uint8Array): Promise<DocInfo> {
  const { doc, pageCount } = await readPdf(bytes, '');
  const pages = doc.getPages().map((p) => {
    const f = frameOf(p);
    return { ...viewerSize(f), rotation: f.rotation };
  });
  const annotated = doc.getPages().some((p) => (p.node.Annots()?.size() ?? 0) > 0);
  return { pageCount, title: doc.getTitle()?.trim() ?? '', pages, annotated };
}

export type StampRequest =
  | { kind: 'inspect'; bytes: Uint8Array }
  | { kind: 'apply'; bytes: Uint8Array; job: StampJob; only?: number };

export type StampReply =
  | { kind: 'info'; info: DocInfo }
  | { kind: 'result'; result: JobResult }
  /** Named rather than thrown: only a message string crosses the worker boundary. */
  | { kind: 'unreadable'; reason: ReadFailure };

/** The one entry point the worker serves, and the page calls directly where there are no workers. */
export async function handleStamp(req: StampRequest): Promise<StampReply> {
  try {
    if (req.kind === 'inspect') return { kind: 'info', info: await inspectPdf(req.bytes) };
    return { kind: 'result', result: await applyJob(req.bytes, req.job, req.only) };
  } catch (err) {
    if (err instanceof PdfReadError) return { kind: 'unreadable', reason: err.reason };
    throw err;
  }
}

export async function applyJob(bytes: Uint8Array, job: StampJob, only?: number): Promise<JobResult> {
  const { doc } = await readPdf(bytes, '');
  switch (job.kind) {
    case 'resize':
    case 'n-up':
    case 'booklet':
      return relayout(doc, job, only);
    default:
      return inPlace(doc, job, only);
  }
}

/** One line of text, as Helvetica can print it. */
const line = (s: string) => printable(s.replace(/[\r\n]+/g, ' ')).text;

function label(page: PDFPage, f: PageFrame, font: PDFFont, text: string, position: Position, size: number) {
  const t = line(text);
  if (t.trim() === '') return;
  const width = font.widthOfTextAtSize(t, size);
  const cap = font.heightAtSize(size, { descender: false });
  const p = placeText(f, anchorText(viewerSize(f), position, width, cap, EDGE));
  page.drawText(t, { x: p.x, y: p.y, size, font, rotate: degrees(p.rotate), color: rgb(0, 0, 0) });
}

function watermark(page: PDFPage, f: PageFrame, font: PDFFont, job: Extract<StampJob, { kind: 'watermark' }>) {
  const t = line(job.text);
  if (t.trim() === '') return;
  const v = viewerSize(f);
  const angle = job.diagonal ? (Math.atan2(v.height, v.width) * 180) / Math.PI : 0;
  const size = fitTurnedText(font.widthOfTextAtSize(t, 1), font.heightAtSize(1, { descender: false }), angle, v, job.share);
  const width = font.widthOfTextAtSize(t, size);
  const cap = font.heightAtSize(size, { descender: false });
  const p = placeText(f, centredText(v, width, cap, angle), angle);
  page.drawText(t, { x: p.x, y: p.y, size, font, rotate: degrees(p.rotate), color: rgb(0.5, 0.5, 0.5), opacity: job.opacity });
}

const BOX_SETTERS = [
  ['TrimBox', 'setTrimBox'],
  ['BleedBox', 'setBleedBox'],
  ['ArtBox', 'setArtBox'],
] as const;

/**
 * Grow the page. MediaBox and CropBox move out together, and any print box
 * the file sets moves with them, or a print shop's trim would cut the new
 * margin straight off again. Where the old CropBox hid part of the page, the
 * new margin is painted white, so growing the page never uncovers content
 * that was cropped away.
 */
function grow(page: PDFPage, f: PageFrame, m: Margins) {
  const media = page.getMediaBox();
  const next = expandBox(f, m);
  page.setMediaBox(next.x, next.y, next.width, next.height);
  page.setCropBox(next.x, next.y, next.width, next.height);
  for (const [get, set] of BOX_SETTERS) if (page.node[get]()) page[set](next.x, next.y, next.width, next.height);

  const v = f.box;
  const hidden = v.x !== media.x || v.y !== media.y || v.width !== media.width || v.height !== media.height;
  if (!hidden) return;
  const bands: Box[] = [
    { x: next.x, y: next.y, width: v.x - next.x, height: next.height },
    { x: v.x + v.width, y: next.y, width: next.x + next.width - (v.x + v.width), height: next.height },
    { x: v.x, y: next.y, width: v.width, height: v.y - next.y },
    { x: v.x, y: v.y + v.height, width: v.width, height: next.y + next.height - (v.y + v.height) },
  ];
  for (const b of bands) if (b.width > 0 && b.height > 0) page.drawRectangle({ ...b, color: rgb(1, 1, 1), borderWidth: 0 });
}

async function inPlace(src: PDFDocument, job: StampJob, only?: number): Promise<JobResult> {
  const total = src.getPageCount();
  let target = src;
  let indexes = src.getPageIndices();
  if (only !== undefined) {
    target = await PDFDocument.create();
    const [copy] = await target.copyPages(src, [only]);
    target.addPage(copy!);
    indexes = [only];
  }
  const needsFont = job.kind !== 'margins' && job.kind !== 'crop';
  const font = needsFont ? await target.embedFont(StandardFonts.Helvetica) : null;
  const numbers = job.kind === 'page-numbers' ? numbering(total, job) : null;
  const pages = target.getPages();

  pages.forEach((page, k) => {
    const i = indexes[k]!;
    const f = frameOf(page);
    switch (job.kind) {
      case 'page-numbers': {
        const n = numbers!.numbers[i];
        if (n != null) label(page, f, font!, numberLabel(job.format, n, numbers!.total), job.position, LABEL_SIZE);
        break;
      }
      case 'bates':
        label(page, f, font!, batesLabel(job, job.start + i), job.position, LABEL_SIZE);
        break;
      case 'header-footer': {
        const values = { page: i + 1, pages: total, date: job.date, title: job.title };
        const sides = ['left', 'center', 'right'] as const;
        sides.forEach((side, s) => {
          label(page, f, font!, fillTokens(job.header[s]!, values), `top-${side}`, HEADER_SIZE);
          label(page, f, font!, fillTokens(job.footer[s]!, values), `bottom-${side}`, HEADER_SIZE);
        });
        break;
      }
      case 'add-date':
        if (job.firstOnly && i > 0) break;
        label(page, f, font!, job.text, job.position, LABEL_SIZE);
        break;
      case 'watermark':
        watermark(page, f, font!, job);
        break;
      case 'margins':
        grow(page, f, marginsForPage(job.margins, i, job.mirror));
        break;
      case 'crop': {
        if (!job.pages.includes(i + 1)) break;
        const box = insetBox(f, job.margins);
        if (!box) throw new Error(`Those margins leave nothing of page ${i + 1}. Make them smaller.`);
        page.setCropBox(box.x, box.y, box.width, box.height);
        break;
      }
    }
  });
  return { bytes: await target.save(), pages: total };
}

async function relayout(src: PDFDocument, job: Extract<StampJob, { kind: 'resize' | 'n-up' | 'booklet' }>, only?: number): Promise<JobResult> {
  const out = await PDFDocument.create();
  const title = src.getTitle();
  const author = src.getAuthor();
  if (title) out.setTitle(title);
  if (author) out.setAuthor(author);

  const pages = src.getPages();
  const frames = pages.map(frameOf);
  const embed = (i: number): Promise<PDFEmbeddedPage> => {
    const b = frames[i]!.box;
    // The bounding box is passed explicitly: pdf-lib's default assumes the
    // MediaBox starts at 0,0 and ignores the CropBox.
    return out.embedPage(pages[i]!, { left: b.x, bottom: b.y, right: b.x + b.width, top: b.y + b.height });
  };
  const draw = async (sheet: PDFPage, i: number, cell: Box, border: boolean) => {
    const f = frames[i]!;
    const fit = fitInto(viewerSize(f), cell);
    const at = placeForm(f, fit.scale, fit);
    // A page with no content stream is blank, and pdf-lib refuses to embed
    // it, so its place on the sheet is simply left empty.
    const contents = pages[i]!.node.Contents();
    if (contents && !(contents instanceof PDFArray && contents.size() === 0)) {
      sheet.drawPage(await embed(i), { x: at.x, y: at.y, xScale: fit.scale, yScale: fit.scale, rotate: degrees(at.rotate) });
    }
    if (border) sheet.drawRectangle({ x: fit.x, y: fit.y, width: fit.width, height: fit.height, borderColor: rgb(0.6, 0.6, 0.6), borderWidth: 0.5 });
  };
  const want = (k: number) => only === undefined || only === k;

  if (job.kind === 'resize') {
    for (let i = 0; i < pages.length; i++) {
      if (!want(i)) continue;
      const plan = resizePlan(viewerSize(frames[i]!), job.paper);
      const sheet = out.addPage([plan.sheet.width, plan.sheet.height]);
      await draw(sheet, i, { x: 0, y: 0, ...plan.sheet }, false);
    }
    return { bytes: await out.save(), pages: pages.length };
  }

  if (job.kind === 'n-up') {
    const grid = nUpGrid(job.perSheet, viewerSize(frames[0]!), job.paper);
    const cells = nUpCells(grid, NUP_MARGIN, job.gap ? NUP_GAP : 0);
    const groups = sheets(pages.length, job.perSheet);
    for (let k = 0; k < groups.length; k++) {
      if (!want(k)) continue;
      const sheet = out.addPage([grid.sheet.width, grid.sheet.height]);
      for (let c = 0; c < groups[k]!.length; c++) await draw(sheet, groups[k]![c]!, cells[c]!, job.border);
    }
    return { bytes: await out.save(), pages: groups.length };
  }

  const sides = bookletOrder(pages.length);
  const { sheet: size, cells } = bookletCells(job.paper);
  for (let k = 0; k < sides.length; k++) {
    if (!want(k)) continue;
    const sheet = out.addPage([size.width, size.height]);
    for (let c = 0; c < 2; c++) {
      const p = sides[k]![c];
      if (p != null) await draw(sheet, p - 1, cells[c]!, false);
    }
  }
  return { bytes: await out.save(), pages: sides.length };
}
