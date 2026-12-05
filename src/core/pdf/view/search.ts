/**
 * Searching a PDF's text, for the viewer.
 *
 * Two halves. findInPages works on each page's reading text (from
 * ../text-layout) and answers "which pages, how many hits, show me the
 * context". itemHits works on the raw runs pdf.js returns and answers "where
 * on the page", so the viewer can draw a box over each hit.
 *
 * The boxes are an approximation and only cover a hit inside one run. A run's
 * width is known but its letters' widths are not, so a hit's box is placed in
 * proportion to its position in the run; that is close for body text and off
 * by a little for a run with very wide and very narrow letters. A hit that
 * crosses two runs (a phrase split over a line, or a word the PDF stored in
 * pieces) is still counted and listed, just not boxed.
 */
import type { TextItem } from '../text-layout';

export interface PageHits {
  page: number;
  count: number;
  snippets: string[];
}

export interface SearchResult {
  hits: PageHits[];
  total: number;
}

/** Characters of context either side of a hit in a snippet. */
const CONTEXT = 30;

const norm = (s: string) => s.replace(/\s+/g, ' ');

export function findInPages(pages: readonly string[], query: string, maxSnippets = 3): SearchResult {
  const q = norm(query).trim().toLowerCase();
  if (q === '') return { hits: [], total: 0 };
  const hits: PageHits[] = [];
  let total = 0;
  pages.forEach((text, i) => {
    const flat = norm(text);
    const lower = flat.toLowerCase();
    let count = 0;
    const snippets: string[] = [];
    for (let at = lower.indexOf(q); at !== -1; at = lower.indexOf(q, at + q.length)) {
      count++;
      if (snippets.length < maxSnippets) {
        const from = Math.max(0, at - CONTEXT);
        const to = Math.min(flat.length, at + q.length + CONTEXT);
        snippets.push(`${from > 0 ? '…' : ''}${flat.slice(from, to).trim()}${to < flat.length ? '…' : ''}`);
      }
    }
    if (count > 0) {
      hits.push({ page: i + 1, count, snippets });
      total += count;
    }
  });
  return { hits, total };
}

export interface PdfRect {
  x: number;
  y: number;
  width: number;
  height: number;
}

/**
 * Boxes, in PDF space (y up), over each hit inside a single run. The box runs
 * from a fifth of the font size below the baseline, where descenders sit, to
 * four fifths above it.
 */
export function itemHits(items: readonly TextItem[], query: string): PdfRect[] {
  const q = norm(query).trim().toLowerCase();
  if (q === '') return [];
  const out: PdfRect[] = [];
  for (const it of items) {
    const len = it.str.length;
    if (len === 0 || it.width <= 0) continue;
    const lower = it.str.toLowerCase();
    for (let at = lower.indexOf(q); at !== -1; at = lower.indexOf(q, at + q.length)) {
      out.push({
        x: it.x + (it.width * at) / len,
        y: it.y - it.height * 0.2,
        width: (it.width * q.length) / len,
        height: it.height,
      });
    }
  }
  return out;
}
