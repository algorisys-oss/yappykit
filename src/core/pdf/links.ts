/**
 * Links between pages, for anything that copies pages with pdf-lib.
 *
 * pdf-lib copies everything an object refers to, so a link to page 9 drags a
 * copy of page 9 into the file, outside the page list, where it adds weight and
 * no viewer shows it. A contents page that links to every page would bring the
 * whole document into a one-page extract. So each link to a page is parked as
 * that page's number before the copy (parkPageLinks), then pointed at the
 * page's new copy after it, or removed when the page did not make it into the
 * output (relink). Links to web addresses are untouched.
 *
 * Parking edits the loaded source, and twice is the same as once. A parked
 * source must not itself be saved: its links would point at numbers.
 */
import { PDFArray, PDFDict, PDFDocument, PDFName, PDFNumber, PDFPage, PDFRef } from 'pdf-lib';

export interface Placed {
  page: PDFPage;
  /** Which source it came from, when there are several. */
  doc: number;
  /** Its 1-based number in its source. */
  number: number;
}

/** Where an annotation keeps its in-document destination: /Dest, or a GoTo action's /D. */
function destHolder(annot: PDFDict): { dict: PDFDict; key: PDFName } | null {
  if (annot.has(PDFName.of('Dest'))) return { dict: annot, key: PDFName.of('Dest') };
  const action = annot.lookupMaybe(PDFName.of('A'), PDFDict);
  if (action && action.get(PDFName.of('S')) === PDFName.of('GoTo')) return { dict: action, key: PDFName.of('D') };
  return null;
}

function annotsOf(page: PDFPage): PDFArray | undefined {
  return page.node.lookupMaybe(PDFName.of('Annots'), PDFArray);
}

/**
 * Cut every reference from an annotation to a page, so copying a page copies
 * only that page. A link's target page becomes its page number; the optional
 * /P back-reference and article beads (/B) are dropped.
 */
export function parkPageLinks(doc: PDFDocument) {
  const pages = doc.getPages();
  const numberOf = new Map(pages.map((p, i) => [p.ref.toString(), i + 1]));
  for (const page of pages) {
    page.node.delete(PDFName.of('B'));
    const annots = annotsOf(page);
    if (!annots) continue;
    for (let i = 0; i < annots.size(); i++) {
      const annot = annots.lookupMaybe(i, PDFDict);
      if (!annot) continue;
      annot.delete(PDFName.of('P'));
      const holder = destHolder(annot);
      const dest = holder && holder.dict.lookupMaybe(holder.key, PDFArray);
      const target = dest?.get(0);
      if (!holder || !dest || !(target instanceof PDFRef)) continue;
      const n = numberOf.get(target.toString());
      if (n === undefined) continue;
      const parked = dest.clone();
      parked.set(0, PDFNumber.of(n));
      holder.dict.set(holder.key, parked);
    }
  }
}

/** Point each parked link at the first copy of its page, or remove it when that page was left out. */
export function relink(placed: readonly Placed[]) {
  const firstCopy = new Map<string, PDFRef>();
  for (const { page, doc, number } of placed) {
    const key = `${doc}:${number}`;
    if (!firstCopy.has(key)) firstCopy.set(key, page.ref);
  }
  for (const { page, doc } of placed) {
    const annots = annotsOf(page);
    if (!annots) continue;
    // Backwards, so removing one does not skip the next.
    for (let i = annots.size() - 1; i >= 0; i--) {
      const annot = annots.lookupMaybe(i, PDFDict);
      const holder = annot && destHolder(annot);
      const dest = holder && holder.dict.lookupMaybe(holder.key, PDFArray);
      const parked = dest?.get(0);
      // A copy of a page shares its annotations, so the second visit finds
      // them already relinked.
      if (!holder || !dest || !(parked instanceof PDFNumber)) continue;
      const target = firstCopy.get(`${doc}:${parked.asNumber()}`);
      if (target) dest.set(0, target);
      else annots.remove(i);
    }
  }
}
