/**
 * Turning a PDF page's text runs back into lines and paragraphs.
 *
 * A PDF does not store text as text. It stores runs of glyphs, each placed at a
 * coordinate, in whatever order the program that wrote it chose. pdf.js hands
 * those runs back as they are, so "Hello world" can arrive as "Hel", "lo" and
 * "world", with no space anywhere: the space was only ever a gap between two
 * positions. This module rebuilds the reading text from the geometry.
 *
 * Pure and DOM-free, so it is tested without pdf.js (which cannot load under
 * jsdom; see ./plan). Coordinates are PDF space: y grows UP the page.
 *
 * Honest limit: lines are read top to bottom across the full width, so two
 * columns come out interleaved line by line. Recovering columns needs layout
 * analysis this does not attempt; the tool page says so.
 */

export interface TextItem {
  str: string;
  /** Left edge of the run. */
  x: number;
  /** Baseline of the run. */
  y: number;
  width: number;
  /** Font size, near enough: pdf.js reports the run's height. */
  height: number;
}

interface Line {
  /** Baseline of the line's tallest run, which ignores raised superscripts. */
  y: number;
  height: number;
  items: TextItem[];
}

/** Two runs share a line when their baselines are within half a line height. */
const SAME_LINE = 0.5;
/** A gap wider than this share of a character is a space between words. */
const WORD_GAP = 0.3;
/** Baselines further apart than this many line heights start a new paragraph. */
const PARAGRAPH_GAP = 1.5;

function groupLines(items: TextItem[]): Line[] {
  const sorted = items
    .filter((it) => it.str.trim() !== '')
    .sort((a, b) => b.y - a.y || a.x - b.x);
  const lines: Line[] = [];
  for (const it of sorted) {
    const line = lines[lines.length - 1];
    if (line && Math.abs(it.y - line.y) <= SAME_LINE * Math.max(line.height, it.height)) {
      line.items.push(it);
      if (it.height > line.height) {
        line.height = it.height;
        line.y = it.y;
      }
    } else {
      lines.push({ y: it.y, height: it.height, items: [it] });
    }
  }
  return lines;
}

function lineText(items: TextItem[]): string {
  const runs = [...items].sort((a, b) => a.x - b.x);
  let out = '';
  let prev: TextItem | null = null;
  for (const it of runs) {
    if (prev) {
      const gap = it.x - (prev.x + prev.width);
      const charWidth = prev.width / Math.max(1, prev.str.length);
      const spaced = /\s$/.test(prev.str) || /^\s/.test(it.str);
      if (!spaced && gap > WORD_GAP * charWidth) out += ' ';
    }
    out += it.str;
    prev = it;
  }
  return out.replace(/\s+$/, '').replace(/[ \t]{2,}/g, ' ');
}

/** One page's runs as text: lines joined by newlines, paragraphs by a blank line. */
export function itemsToText(items: TextItem[]): string {
  const lines = groupLines(items);
  let out = '';
  lines.forEach((line, i) => {
    if (i > 0) {
      const prev = lines[i - 1]!;
      out += prev.y - line.y > PARAGRAPH_GAP * Math.max(prev.height, line.height) ? '\n\n' : '\n';
    }
    out += lineText(line.items);
  });
  return out;
}

export interface JoinOptions {
  /** Put a "Page N" heading before each page, so text can be traced back. */
  pageNumbers: boolean;
}

/**
 * The whole document. With page numbers an empty page keeps its heading, so
 * "Page 7" in the text is page 7 of the PDF; without them it is simply skipped.
 */
export function joinPages(pages: string[], options: JoinOptions): string {
  if (options.pageNumbers) {
    return pages.map((text, i) => `Page ${i + 1}\n\n${text}`).join('\n\n');
  }
  return pages.filter((text) => text !== '').join('\n\n');
}

export function countWords(text: string): number {
  const t = text.trim();
  return t === '' ? 0 : t.split(/\s+/).length;
}
