/**
 * Comparing the text of two PDFs, page by page.
 *
 * Page N is compared with page N. That is the right pairing for the common
 * job, two drafts of one document, and it is predictable: a page added near
 * the start shifts everything after it, and the result shows that as every
 * later page changed rather than guessing at an alignment. Pages past the end
 * of the shorter file are reported as being in one file only.
 *
 * The line diff itself is ../../text/diff, the same tested Myers diff the Diff
 * Checker uses.
 */
import { diffLines, diffStats, type DiffLine, type DiffOptions } from '../../text/diff';

export type PageStatus = 'same' | 'changed' | 'onlyFirst' | 'onlySecond';

export interface PageComparison {
  page: number;
  status: PageStatus;
  lines: DiffLine[];
  added: number;
  removed: number;
}

export interface Comparison {
  pages: PageComparison[];
  same: number;
  changed: number;
  onlyFirst: number;
  onlySecond: number;
}

export function comparePages(a: readonly string[], b: readonly string[], opts: DiffOptions = {}): Comparison {
  const out: Comparison = { pages: [], same: 0, changed: 0, onlyFirst: 0, onlySecond: 0 };
  const n = Math.max(a.length, b.length);
  for (let i = 0; i < n; i++) {
    const inA = i < a.length;
    const inB = i < b.length;
    const lines = diffLines(inA ? a[i]! : '', inB ? b[i]! : '', opts);
    const s = diffStats(lines);
    const status: PageStatus = !inB ? 'onlyFirst' : !inA ? 'onlySecond' : s.added + s.removed === 0 ? 'same' : 'changed';
    out[status]++;
    out.pages.push({ page: i + 1, status, lines, added: s.added, removed: s.removed });
  }
  return out;
}

const pages = (n: number) => `${n} ${n === 1 ? 'page' : 'pages'}`;

/** One sentence on the page counts, naming the pages only one file has. */
export function pageCountNote(na: number, nb: number): string {
  if (na === nb) return `Both PDFs have ${pages(na)}.`;
  const lo = Math.min(na, nb) + 1;
  const hi = Math.max(na, nb);
  const which = na > nb ? 'first' : 'second';
  const range = lo === hi ? `Page ${lo} is` : `Pages ${lo} to ${hi} are`;
  return `The first PDF has ${pages(na)} and the second has ${nb}. ${range} only in the ${which}.`;
}
