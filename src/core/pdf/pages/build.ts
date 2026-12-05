/**
 * Writing a page plan (./plan) out as a new PDF, with pdf-lib.
 *
 * Pages are copied object for object with `copyPages`, never re-rendered: text
 * stays text, images keep every pixel, and a turn is the page's /Rotate entry
 * rather than a redrawn picture. What a page copy cannot carry is anything
 * that lives on the document instead of on a page: bookmarks (the outline),
 * the form's field list (the fields still show, but are no longer fillable),
 * named destinations, attachments and tagged-PDF structure.
 *
 * Links between pages need help. pdf-lib copies everything an object refers
 * to, so a link to page 9 drags a copy of page 9 into the file, outside the
 * page list, where it adds weight and no viewer shows it. A contents page that
 * links to every page would bring the whole document into a one-page extract.
 * So each link to a page is parked as that page's number before the copy, then
 * pointed at the page's new copy after it, or removed when the page did not
 * make it into the output. Links to web addresses are untouched.
 *
 * Runs in pages.worker.ts; nothing here touches the DOM.
 */
import { PDFArray, PDFDict, PDFDocument, PDFName, PDFNumber, PDFPage, PDFPageLeaf, PDFRef, degrees } from 'pdf-lib';
import { readPdf, PdfReadError, type ReadFailure } from '../merge';
import type { Step } from './plan';

export type Inspection =
  | { ok: true; pageCount: number; hasFormFields: boolean; hasOutline: boolean }
  | { ok: false; reason: ReadFailure };

/** Is this a PDF we can work on, and what will a page copy lose from it? */
export async function inspectPdf(bytes: Uint8Array): Promise<Inspection> {
  try {
    const source = await readPdf(bytes, '');
    const outline = source.doc.catalog.lookupMaybe(PDFName.of('Outlines'), PDFDict);
    return {
      ok: true,
      pageCount: source.pageCount,
      hasFormFields: source.hasFormFields,
      hasOutline: !!outline?.get(PDFName.of('First')),
    };
  } catch (err) {
    if (err instanceof PdfReadError) return { ok: false, reason: err.reason };
    throw err;
  }
}

/** One new document per plan. The sources are read once however many plans there are. */
export async function buildPdfs(sources: readonly Uint8Array[], plans: readonly Step[][]): Promise<Uint8Array[]> {
  if (plans.some((plan) => plan.length === 0)) throw new Error('There are no pages to write.');
  const docs: PDFDocument[] = [];
  for (const bytes of sources) {
    const doc = await PDFDocument.load(bytes, { ignoreEncryption: true });
    parkPageLinks(doc);
    docs.push(doc);
  }
  const out: Uint8Array[] = [];
  for (const plan of plans) out.push(await build(docs, plan));
  return out;
}

interface Placed {
  page: PDFPage;
  doc: number;
  /** Its 1-based number in its source. */
  number: number;
}

async function build(docs: readonly PDFDocument[], plan: readonly Step[]): Promise<Uint8Array> {
  const out = await PDFDocument.create();
  copyInfo(docs[0]!, out);

  // Each source page is copied once; a page used twice gets a second page
  // object over the same content, so it can be turned on its own without the
  // file storing its content twice.
  const copied = new Map<string, PDFPage>();
  for (let d = 0; d < docs.length; d++) {
    const wanted = [...new Set(plan.flatMap((s) => ('page' in s && s.doc === d ? [s.page - 1] : [])))];
    const pages = await out.copyPages(docs[d]!, wanted);
    wanted.forEach((index, i) => copied.set(`${d}:${index + 1}`, pages[i]!));
  }

  const pristine = new Map<string, PDFPageLeaf>();
  const placed: Placed[] = [];
  for (const step of plan) {
    if ('blankLike' in step) {
      const like = docs[step.blankLike.doc]!.getPage(step.blankLike.page - 1);
      const { width, height } = like.getCropBox();
      const sideways = like.getRotation().angle % 180 !== 0;
      out.addPage(sideways ? [height, width] : [width, height]);
      continue;
    }
    const key = `${step.doc}:${step.page}`;
    let page = copied.get(key)!;
    if (pristine.has(key)) {
      const node = pristine.get(key)!.clone();
      page = PDFPage.of(node, out.context.register(node), out);
    } else {
      // Taken before the first use turns the page, so later copies start unturned.
      pristine.set(key, page.node.clone());
    }
    out.addPage(page);
    if (step.turn) page.setRotation(degrees((page.getRotation().angle + step.turn) % 360));
    placed.push({ page, doc: step.doc, number: step.page });
  }

  relink(placed);
  return out.save();
}

function copyInfo(from: PDFDocument, to: PDFDocument) {
  const title = from.getTitle();
  const author = from.getAuthor();
  const subject = from.getSubject();
  const keywords = from.getKeywords();
  if (title) to.setTitle(title);
  if (author) to.setAuthor(author);
  if (subject) to.setSubject(subject);
  if (keywords) to.setKeywords([keywords]);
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
function parkPageLinks(doc: PDFDocument) {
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
function relink(placed: readonly Placed[]) {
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
