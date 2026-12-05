/**
 * A PDF's text as simple semantic HTML: headings, paragraphs, one section per page.
 *
 * Like ../text-layout this rebuilds structure from geometry, because a PDF
 * stores none. Lines are runs whose baselines nearly match; a line's text is
 * joined by ../text-layout's itemsToText, so word spacing follows the same
 * rule as PDF to Text. Two more rules are added here:
 *
 *   - Paragraphs: a gap between baselines of more than 1.5 line heights
 *     starts a new one. Lines inside a paragraph are joined with a space.
 *   - Headings: the body size is the size most of the document's characters
 *     are set in. A line at least 1.2 times that is a heading, and the
 *     distinct heading sizes are ranked, largest first, as h1, h2 and h3.
 *     With one size throughout, nothing is called a heading: guessing from
 *     bold or capitals would be wrong more often than right.
 *
 * Layout, images, tables, links and colour are not reproduced, and the output
 * says nothing it cannot back up. Every string from the PDF is escaped: the
 * HTML is shown in the page, so PDF text must never become markup.
 */
import { itemsToText, type TextItem } from '../text-layout';

const SAME_LINE = 0.5;
const PARAGRAPH_GAP = 1.5;
const HEADING_RATIO = 1.2;
/** A "heading" longer than this is a paragraph set large, such as a pull quote. */
const MAX_HEADING_CHARS = 200;

interface Line {
  y: number;
  size: number;
  items: TextItem[];
  text: string;
}

export function escapeHtml(s: string): string {
  return s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);
}

function toLines(items: readonly TextItem[]): Line[] {
  const sorted = items.filter((it) => it.str.trim() !== '').sort((a, b) => b.y - a.y || a.x - b.x);
  const lines: Line[] = [];
  for (const it of sorted) {
    const line = lines[lines.length - 1];
    if (line && Math.abs(it.y - line.y) <= SAME_LINE * Math.max(line.size, it.height)) {
      line.items.push(it);
      if (it.height > line.size) {
        line.size = it.height;
        line.y = it.y;
      }
    } else {
      lines.push({ y: it.y, size: it.height, items: [it], text: '' });
    }
  }
  for (const l of lines) l.text = itemsToText(l.items).replace(/\s+/g, ' ').trim();
  return lines.filter((l) => l.text !== '');
}

/** Sizes are compared to the half point, so 11.98 and 12 count as one size. */
const sizeKey = (n: number) => Math.round(n * 2) / 2;

export interface HtmlResult {
  html: string;
  headings: number;
  paragraphs: number;
  /** 1-based numbers of the pages that had no text at all. */
  emptyPages: number[];
}

export function documentToHtml(pages: ReadonlyArray<readonly TextItem[]>, title: string): HtmlResult {
  const pageLines = pages.map(toLines);

  const chars = new Map<number, number>();
  for (const lines of pageLines) {
    for (const l of lines) chars.set(sizeKey(l.size), (chars.get(sizeKey(l.size)) ?? 0) + l.text.length);
  }
  let body = 0;
  let most = -1;
  for (const [size, n] of chars) {
    if (n > most || (n === most && size < body)) {
      body = size;
      most = n;
    }
  }
  const isHeading = (l: Line) => sizeKey(l.size) >= body * HEADING_RATIO && l.text.length <= MAX_HEADING_CHARS;
  const headingSizes = [...new Set(pageLines.flat().filter(isHeading).map((l) => sizeKey(l.size)))].sort((a, b) => b - a);
  const level = (l: Line) => Math.min(3, headingSizes.indexOf(sizeKey(l.size)) + 1);

  let headings = 0;
  let paragraphs = 0;
  const emptyPages: number[] = [];
  const sections = pageLines.map((lines, i) => {
    const n = i + 1;
    if (lines.length === 0) {
      emptyPages.push(n);
      return `<section id="page-${n}">\n<!-- Page ${n} has no text. It may be blank or a scanned image. -->\n</section>`;
    }
    const blocks: string[] = [];
    let para: string[] = [];
    let prev: Line | null = null;
    const flush = () => {
      if (para.length) {
        blocks.push(`<p>${escapeHtml(para.join(' '))}</p>`);
        paragraphs++;
      }
      para = [];
    };
    for (const l of lines) {
      if (isHeading(l)) {
        flush();
        const h = level(l);
        const last = blocks[blocks.length - 1];
        // A heading that wraps onto a second line is one heading, not two.
        if (prev && isHeading(prev) && level(prev) === h && last?.startsWith(`<h${h}>`)) {
          blocks[blocks.length - 1] = last.replace(`</h${h}>`, ` ${escapeHtml(l.text)}</h${h}>`);
        } else {
          blocks.push(`<h${h}>${escapeHtml(l.text)}</h${h}>`);
          headings++;
        }
      } else {
        if (prev && (isHeading(prev) || prev.y - l.y > PARAGRAPH_GAP * Math.max(prev.size, l.size))) flush();
        para.push(l.text);
      }
      prev = l;
    }
    flush();
    return `<section id="page-${n}">\n${blocks.join('\n')}\n</section>`;
  });

  const html = [
    '<!DOCTYPE html>',
    '<html>',
    '<head>',
    '<meta charset="utf-8">',
    '<meta name="viewport" content="width=device-width, initial-scale=1">',
    `<title>${escapeHtml(title)}</title>`,
    '</head>',
    '<body>',
    ...sections,
    '</body>',
    '</html>',
    '',
  ].join('\n');
  return { html, headings, paragraphs, emptyPages };
}
