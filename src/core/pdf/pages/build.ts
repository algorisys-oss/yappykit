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
 * Links between pages are parked before the copy and relinked after it; see
 * ../links for why.
 *
 * Runs in pages.worker.ts; nothing here touches the DOM.
 */
import { PDFDict, PDFDocument, PDFName, PDFPage, PDFPageLeaf, degrees } from 'pdf-lib';
import { readPdf, PdfReadError, type ReadFailure } from '../merge';
import { parkPageLinks, relink, type Placed } from '../links';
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
