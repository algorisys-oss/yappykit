/**
 * A PDF's outline (the bookmarks panel), flattened for a list.
 *
 * pdf.js returns the outline as a tree whose entries point at a destination,
 * not a page number; ./pdfjs resolves each one to a page first. An entry whose
 * destination cannot be resolved keeps a null page and is shown without a
 * link, rather than dropped, so the tree's shape stays recognisable.
 */

export interface OutlineNode {
  title: string;
  page: number | null;
  items: OutlineNode[];
}

export interface OutlineRow {
  title: string;
  page: number | null;
  depth: number;
}

/** Deeper levels than this are rare and make an unreadable sidebar. */
export const MAX_OUTLINE_DEPTH = 6;

export function flattenOutline(nodes: readonly OutlineNode[], maxDepth = MAX_OUTLINE_DEPTH): OutlineRow[] {
  const out: OutlineRow[] = [];
  const walk = (list: readonly OutlineNode[], depth: number) => {
    if (depth >= maxDepth) return;
    for (const n of list) {
      out.push({ title: n.title.trim() || 'Untitled', page: n.page, depth });
      walk(n.items, depth + 1);
    }
  };
  walk(nodes, 0);
  return out;
}
