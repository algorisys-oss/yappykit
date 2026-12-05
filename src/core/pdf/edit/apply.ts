/**
 * Writing marks and page changes into a PDF, with pdf-lib.
 *
 * Marks are drawn INTO each page's content, not added as PDF annotations. A
 * drawn mark looks the same in every reader and prints, which annotations do
 * not reliably do, and it cannot be hidden by a viewer's "hide comments"
 * setting. The price is that a reader cannot select or delete it as a comment
 * later; the tool pages say so.
 *
 * Each page's drawing is wrapped in its own graphics state with one matrix from
 * "seen" points to the page's space (./geometry), so marks land upright on a
 * rotated page and on a crop box that does not start at 0,0. pdf-lib already
 * wraps the page's existing content in q/Q before adding any, so state left
 * open by the original drawing cannot leak into ours.
 *
 * The file is edited in place rather than copied into a new document, so its
 * title, author, bookmarks and form fields stay. Runs in ./edit.worker.
 */
import {
  StandardFonts,
  BlendMode,
  LineCapStyle,
  rgb,
  degrees,
  pushGraphicsState,
  popGraphicsState,
  concatTransformationMatrix,
  type PDFFont,
  type PDFImage,
  type PDFPage,
} from 'pdf-lib';
import { printable } from '@core/business-doc/encode';
import { readPdf } from '../merge';
import { wrapLine } from '../text-pdf';
import { normRotation, visualSize, visualToUser, rectToPdf, pointToPdf } from './geometry';
import { INK, HIGHLIGHT, HIGHLIGHT_OPACITY, STROKE, lineEnds, arrowHead, type Item } from './model';

/** Line spacing of a text box, as a multiple of its size. The preview uses the same. */
export const TEXT_LEADING = 1.2;
/** First baseline below the box top, as a multiple of the size: where a browser puts it at that leading. */
export const TEXT_BASELINE = 0.95;

export interface PageOp {
  /** Index of the page in the source, from 0. */
  from: number;
  /** Extra clockwise turn, added to the page's own. */
  rotate: number;
}

export interface EditRequest {
  bytes: Uint8Array;
  items: Item[];
  /** PNG bytes by the key an image item names. */
  images: Record<string, Uint8Array>;
  /** The pages to keep, in order. Omitted: every page, unchanged. */
  pages?: PageOp[];
}

export interface EditResult {
  bytes: Uint8Array;
  pages: number;
  /** Characters typed into text boxes that the font cannot draw; each became "?". */
  missing: string[];
}

export async function inspectPdf(bytes: Uint8Array): Promise<{ pages: number; hasFormFields: boolean }> {
  const src = await readPdf(bytes, '');
  return { pages: src.pageCount, hasFormFields: src.hasFormFields };
}

const color = (c: [number, number, number]) => rgb(c[0], c[1], c[2]);

interface Kit {
  font: PDFFont;
  images: Map<string, PDFImage>;
  missing: string[];
}

function drawItem(page: PDFPage, item: Item, vw: number, vh: number, kit: Kit): void {
  const box = rectToPdf(item.rect, vw, vh);
  switch (item.kind) {
    case 'text': {
      const top = box.y + box.h;
      const size = item.size;
      let y = top - size * TEXT_BASELINE;
      for (const para of item.text.split('\n')) {
        const p = printable(para);
        for (const ch of p.missing) if (!kit.missing.includes(ch)) kit.missing.push(ch);
        for (const line of wrapLine(p.text, box.w, (s) => kit.font.widthOfTextAtSize(s, size))) {
          if (line.trim() !== '') page.drawText(line, { x: box.x, y, size, font: kit.font, color: color(INK[item.color]) });
          y -= size * TEXT_LEADING;
        }
      }
      return;
    }
    case 'highlight':
      page.drawRectangle({ x: box.x, y: box.y, width: box.w, height: box.h, color: color(HIGHLIGHT), opacity: HIGHLIGHT_OPACITY, blendMode: BlendMode.Multiply });
      return;
    case 'rect': {
      // Inset by half the stroke so the outline sits inside the box drawn on screen.
      const i = STROKE / 2;
      page.drawRectangle({
        x: box.x + i,
        y: box.y + i,
        width: Math.max(0, box.w - STROKE),
        height: Math.max(0, box.h - STROKE),
        borderColor: color(INK[item.color]),
        borderWidth: STROKE,
      });
      return;
    }
    case 'line':
    case 'arrow': {
      const ends = lineEnds(item);
      const start = pointToPdf(ends.start, vw, vh);
      const end = pointToPdf(ends.end, vw, vh);
      const ink = color(INK[item.color]);
      const stroke = { thickness: STROKE, color: ink, lineCap: LineCapStyle.Round };
      page.drawLine({ start, end, ...stroke });
      if (item.kind === 'arrow') {
        for (const barb of arrowHead(start, end, STROKE * 5)) page.drawLine({ start: end, end: barb, ...stroke });
      }
      return;
    }
    case 'ink': {
      // drawSvgPath measures y downwards from (x, y), as the strokes are stored.
      const path = item.strokes
        .filter((s) => s.length > 0)
        .map((s) => {
          const pts = s.length === 1 ? [s[0]!, s[0]!] : s;
          return pts.map((p, k) => `${k === 0 ? 'M' : 'L'}${(p.x * box.w).toFixed(2)} ${(p.y * box.h).toFixed(2)}`).join(' ');
        })
        .join(' ');
      if (path) {
        page.drawSvgPath(path, { x: box.x, y: box.y + box.h, borderColor: color(INK[item.color]), borderWidth: STROKE, borderLineCap: LineCapStyle.Round });
      }
      return;
    }
    case 'image': {
      const img = kit.images.get(item.image);
      if (img) page.drawImage(img, { x: box.x, y: box.y, width: box.w, height: box.h });
      return;
    }
  }
}

export async function applyEdits(req: EditRequest): Promise<EditResult> {
  const doc = (await readPdf(req.bytes, '')).doc;
  const pages = doc.getPages();
  const kit: Kit = { font: await doc.embedFont(StandardFonts.Helvetica), images: new Map(), missing: [] };
  for (const [key, png] of Object.entries(req.images)) {
    if (req.items.some((it) => it.kind === 'image' && it.image === key)) kit.images.set(key, await doc.embedPng(png));
  }

  const byPage = new Map<number, Item[]>();
  for (const item of req.items) {
    if (!pages[item.page]) continue;
    byPage.set(item.page, [...(byPage.get(item.page) ?? []), item]);
  }
  for (const [index, items] of byPage) {
    const page = pages[index]!;
    const crop = page.getCropBox();
    const box = { ...crop, rotate: page.getRotation().angle };
    const seen = visualSize(box);
    page.pushOperators(pushGraphicsState(), concatTransformationMatrix(...visualToUser(box)));
    for (const item of items) drawItem(page, item, seen.width, seen.height, kit);
    page.pushOperators(popGraphicsState());
  }

  if (req.pages) {
    if (req.pages.length === 0) throw new Error('Keep at least one page.');
    for (let i = pages.length - 1; i >= 0; i--) doc.removePage(i);
    for (const op of req.pages) {
      const page = pages[op.from];
      if (!page) throw new Error(`There is no page ${op.from + 1}.`);
      page.setRotation(degrees(normRotation(page.getRotation().angle + op.rotate)));
      doc.addPage(page);
    }
  }

  return { bytes: await doc.save(), pages: doc.getPageCount(), missing: kit.missing };
}

/** report.pdf from the signing tool becomes report-pdf-sign.pdf. */
export function editedName(source: string, tool: string): string {
  return `${source.replace(/\.pdf$/i, '')}-${tool}.pdf`;
}
