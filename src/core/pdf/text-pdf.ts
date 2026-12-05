/**
 * Plain text as a clean PDF.
 *
 * Laid out with the standard 14 fonts, so nothing is embedded and the file
 * opens the same in every reader. Those fonts are WinAnsi encoded, and the
 * business documents already decide what to do about characters outside it:
 * print "?" and name them (see core/business-doc/encode). This reuses that.
 *
 * Whitespace is kept as typed, because the text most often turned into a PDF
 * this way is a log, a listing or a README, where indentation carries meaning.
 * A long line wraps at a space, or mid-word when one word is wider than the
 * page. A form feed starts a new page, which is how printers have always read it.
 *
 * Layout is pure and takes a measure function, so the tests check positions
 * without pdf-lib. ./text-pdf.worker runs buildTextPdf off the main thread.
 */
import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';
import { printable } from '@core/business-doc/encode';
import { A4, LETTER } from './from-images';

export type Paper = 'a4' | 'letter';
export type Family = 'helvetica' | 'times' | 'courier';
export type MarginSize = 'narrow' | 'normal' | 'wide';

export interface TextPdfOptions {
  paper: Paper;
  margin: MarginSize;
  family: Family;
  /** Font size in points. */
  size: number;
}

export const MARGIN_PT: Record<MarginSize, number> = { narrow: 36, normal: 54, wide: 72 };

/** Line spacing as a multiple of the font size. */
export const LEADING = 1.3;

/** What people want the page to be, rather than which font at which size. */
export const PRESETS = [
  { key: 'readable', label: 'Readable', family: 'helvetica', size: 12 },
  { key: 'compact', label: 'Compact', family: 'times', size: 10 },
  { key: 'code', label: 'Code listing', family: 'courier', size: 9 },
] as const satisfies ReadonlyArray<{ key: string; label: string; family: Family; size: number }>;

export type PresetKey = (typeof PRESETS)[number]['key'];

/** A book's worth of text. Past it the page says so rather than trying. */
export const MAX_TEXT_CHARS = 2_000_000;

const TAB = 4;

/** Width of `s` in points at the given size. */
export type Measure = (s: string, size: number) => number;

/** The pieces of `line` that fit `maxWidth`, breaking at spaces where it can. */
export function wrapLine(line: string, maxWidth: number, width: (s: string) => number): string[] {
  if (width(line.trimEnd()) <= maxWidth) return [line];
  const out: string[] = [];
  let indent = /^\s*/.exec(line)![0];
  if (width(indent) > maxWidth / 2) indent = '';
  const tokens = line.slice(indent.length).match(/\S+\s*/g) ?? [];
  let cur = indent;
  for (const token of tokens) {
    const tryLine = cur + token;
    if (width(tryLine.trimEnd()) <= maxWidth) {
      cur = tryLine;
      continue;
    }
    if (cur.trim() !== '') out.push(cur.trimEnd());
    cur = '';
    let rest = token;
    while (width(rest.trimEnd()) > maxWidth) {
      // Grow the piece a character at a time: a long token (a URL, a base64
      // blob) is cut once per line, not searched from the end each time.
      let n = 1;
      while (n < rest.length && width(rest.slice(0, n + 1)) <= maxWidth) n++;
      out.push(rest.slice(0, n));
      rest = rest.slice(n);
    }
    cur = rest;
  }
  if (cur.trim() !== '' || out.length === 0) out.push(cur.trimEnd());
  return out;
}

function expandTabs(line: string): string {
  if (!line.includes('\t')) return line;
  let out = '';
  for (const ch of line) {
    if (ch === '\t') out += ' '.repeat(TAB - (out.length % TAB));
    else out += ch;
  }
  return out;
}

export interface TextLayout {
  /** Each page's lines, already encoded for the font. */
  pages: string[][];
  width: number;
  height: number;
  margin: number;
  size: number;
  leading: number;
  /** Characters printed as "?", in first-seen order. */
  missing: string[];
}

export function layoutText(text: string, options: TextPdfOptions, measure: Measure): TextLayout {
  const paper = options.paper === 'letter' ? LETTER : A4;
  const width = paper.short;
  const height = paper.long;
  const margin = MARGIN_PT[options.margin];
  const size = options.size;
  const leading = size * LEADING;
  const maxWidth = width - 2 * margin;
  const perPage = Math.max(1, Math.floor((height - 2 * margin - size) / leading) + 1);

  const missing: string[] = [];
  const cache = new Map<string, number>();
  const measureLine = (s: string) => {
    let w = cache.get(s);
    if (w === undefined) {
      w = measure(s, size);
      if (s.length < 64) cache.set(s, w);
    }
    return w;
  };

  const segments = text.replace(/\r\n?/g, '\n').split('\f');
  if (segments.length > 1 && segments[segments.length - 1] === '') segments.pop();

  const pages: string[][] = [];
  for (const segment of segments) {
    let page: string[] = [];
    pages.push(page);
    if (segment === '') continue;
    for (const raw of segment.split('\n')) {
      const p = printable(expandTabs(raw));
      for (const ch of p.missing) if (!missing.includes(ch)) missing.push(ch);
      for (const line of wrapLine(p.text, maxWidth, measureLine)) {
        if (page.length === perPage) {
          page = [];
          pages.push(page);
        }
        page.push(line);
      }
    }
  }
  return { pages, width, height, margin, size, leading, missing };
}

const FONTS: Record<Family, StandardFonts> = {
  helvetica: StandardFonts.Helvetica,
  times: StandardFonts.TimesRoman,
  courier: StandardFonts.Courier,
};

export interface TextPdfRequest {
  text: string;
  options: TextPdfOptions;
  /** Written into the document's title. */
  title?: string;
}

export interface TextPdf {
  bytes: Uint8Array;
  pages: number;
  missing: string[];
}

export async function buildTextPdf(req: TextPdfRequest): Promise<TextPdf> {
  const pdf = await PDFDocument.create();
  const font = await pdf.embedFont(FONTS[req.options.family]);
  const layout = layoutText(req.text, req.options, (s, size) => font.widthOfTextAtSize(s, size));
  const ink = rgb(0, 0, 0);

  for (const lines of layout.pages) {
    const page = pdf.addPage([layout.width, layout.height]);
    let y = layout.height - layout.margin - layout.size;
    for (const line of lines) {
      if (line !== '') page.drawText(line, { x: layout.margin, y, size: layout.size, font, color: ink });
      y -= layout.leading;
    }
  }

  if (req.title) pdf.setTitle(req.title);
  pdf.setProducer('YappyKit');
  pdf.setCreator('YappyKit');
  return { bytes: await pdf.save(), pages: layout.pages.length, missing: layout.missing };
}

/** notes.txt becomes notes.pdf; typed text becomes text.pdf. */
export function textPdfName(fileName: string | null): string {
  if (!fileName) return 'text.pdf';
  return `${fileName.replace(/\.[^.]*$/, '') || 'text'}.pdf`;
}
