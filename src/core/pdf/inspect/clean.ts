/**
 * The two inspector tools that write a file back: metadata removal and form
 * flattening. Both run in the worker beside ./inspect.
 *
 * pdf-lib saves a whole new file rather than appending to the old one. That is
 * what makes metadata removal mean something: an incremental save would leave
 * the old Info dictionary sitting in the earlier revision, readable by anyone
 * who looks past the last trailer.
 */
import { PDFArray, PDFDict, PDFDocument, PDFName, PDFRef, PDFSignature, PDFStream, type PDFContext, type PDFObject } from 'pdf-lib';
import { PdfReadError } from '../merge';

async function open(bytes: Uint8Array): Promise<PDFDocument> {
  let doc: PDFDocument;
  try {
    // updateMetadata: false, or pdf-lib writes its own Producer and dates into
    // the very dictionary we are about to remove.
    doc = await PDFDocument.load(bytes, { ignoreEncryption: true, updateMetadata: false });
  } catch {
    throw new PdfReadError('unreadable');
  }
  if (doc.isEncrypted) throw new PdfReadError('encrypted');
  return doc;
}

/** Every object reachable from the catalog. */
function reachable(ctx: PDFContext, root: PDFRef): Set<string> {
  const seen = new Set<string>();
  const stack: PDFObject[] = [root];
  while (stack.length) {
    const o = stack.pop()!;
    if (o instanceof PDFRef) {
      if (seen.has(o.tag)) continue;
      seen.add(o.tag);
      const target = ctx.lookup(o);
      if (target) stack.push(target);
    } else if (o instanceof PDFArray) {
      stack.push(...o.asArray());
    } else if (o instanceof PDFDict) {
      stack.push(...o.values());
    } else if (o instanceof PDFStream) {
      stack.push(...o.dict.values());
    }
  }
  return seen;
}

export interface StripResult {
  bytes: Uint8Array;
  removed: {
    /** Entries the Info dictionary held: Title, Author, Producer and so on. */
    infoEntries: number;
    /** XMP packets: the document's own and any attached to pages, images or fonts. */
    xmpStreams: number;
    /** Objects nothing in the document pointed to, left over from earlier edits. */
    orphans: number;
  };
}

export async function stripMetadata(bytes: Uint8Array): Promise<StripResult> {
  const doc = await open(bytes);
  const ctx = doc.context;
  const removed = { infoEntries: 0, xmpStreams: 0, orphans: 0 };
  const unlinked = new Set<string>();

  const infoRef = ctx.trailerInfo.Info;
  const info = ctx.lookup(infoRef);
  if (info instanceof PDFDict) removed.infoEntries = info.keys().length;
  if (infoRef instanceof PDFRef) unlinked.add(infoRef.tag);
  ctx.trailerInfo.Info = undefined;

  const metadata = PDFName.of('Metadata');
  const strip = (o: PDFObject | undefined, depth: number) => {
    if (depth > 64) return;
    const dict = o instanceof PDFDict ? o : o instanceof PDFStream ? o.dict : null;
    if (o instanceof PDFArray) for (const x of o.asArray()) if (!(x instanceof PDFRef)) strip(x, depth + 1);
    if (!dict) return;
    const m = dict.get(metadata);
    if (m !== undefined) {
      dict.delete(metadata);
      removed.xmpStreams++;
      if (m instanceof PDFRef) unlinked.add(m.tag);
    }
    for (const v of dict.values()) if (!(v instanceof PDFRef)) strip(v, depth + 1);
  };
  for (const [, obj] of ctx.enumerateIndirectObjects()) strip(obj, 0);

  const keep = reachable(ctx, ctx.trailerInfo.Root as PDFRef);
  for (const [ref] of ctx.enumerateIndirectObjects()) {
    if (keep.has(ref.tag)) continue;
    ctx.delete(ref);
    if (!unlinked.has(ref.tag)) removed.orphans++;
  }

  // updateFieldAppearances: false keeps a form exactly as it was; this tool
  // removes metadata and nothing else.
  return { bytes: await doc.save({ updateFieldAppearances: false }), removed };
}

export interface FlattenResult {
  fields: number;
  signatures: number;
  /** Null when there was nothing to flatten, so no copy is offered. */
  bytes: Uint8Array | null;
}

export async function flattenForm(bytes: Uint8Array): Promise<FlattenResult> {
  const doc = await open(bytes);
  let form;
  try {
    form = doc.getForm();
  } catch {
    throw new PdfReadError('unreadable');
  }
  const fields = form.getFields();
  if (fields.length === 0) return { fields: 0, signatures: 0, bytes: null };
  const signatures = fields.filter((f) => f instanceof PDFSignature).length;
  form.flatten();
  return { fields: fields.length, signatures, bytes: await doc.save() };
}
