/** Test helpers for PDFs with links between pages. Imported by tests only. */
import { PDFArray, PDFDict, PDFDocument, PDFName, PDFRef } from 'pdf-lib';

const load = (bytes: Uint8Array) => PDFDocument.load(bytes);

export /** Page objects anywhere in the file, in the page tree or not. */
async function pageObjects(bytes: Uint8Array): Promise<number> {
  const doc = await load(bytes);
  return doc.context
    .enumerateIndirectObjects()
    .filter(([, o]) => o instanceof PDFDict && o.get(PDFName.of('Type')) === PDFName.of('Page')).length;
}

/** Adds a link on page `from` (1-based) to page `to`, the way a table of contents does. */
export function link(doc: PDFDocument, from: number, to: number) {
  const pages = doc.getPages();
  const annot = doc.context.register(
    doc.context.obj({
      Type: 'Annot',
      Subtype: 'Link',
      Rect: [0, 0, 10, 10],
      Dest: [pages[to - 1]!.ref, 'Fit'],
      P: pages[from - 1]!.ref,
    }),
  );
  const node = pages[from - 1]!.node;
  const existing = node.lookupMaybe(PDFName.of('Annots'), PDFArray);
  if (existing) existing.push(annot);
  else node.set(PDFName.of('Annots'), doc.context.obj([annot]));
}

/** Where each link on output page `n` (1-based) goes, as an output page number, or 'away'. */
export async function linkTargets(bytes: Uint8Array, n: number): Promise<(number | 'away')[]> {
  const doc = await load(bytes);
  const refs = doc.getPages().map((pg) => pg.ref.toString());
  const annots = doc.getPages()[n - 1]!.node.lookupMaybe(PDFName.of('Annots'), PDFArray);
  if (!annots) return [];
  return annots.asArray().map((a) => {
    const dict = doc.context.lookup(a, PDFDict);
    const uri = dict.lookupMaybe(PDFName.of('A'), PDFDict);
    if (uri) return 'away';
    const dest = dict.lookup(PDFName.of('Dest'), PDFArray).get(0);
    return dest instanceof PDFRef ? refs.indexOf(dest.toString()) + 1 : -1;
  });
}
