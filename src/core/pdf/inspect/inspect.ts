/**
 * One pass over a PDF that answers every question the inspector tools ask.
 *
 * pdf-lib's low-level API does the parsing: the file is loaded without letting
 * pdf-lib touch the metadata (it otherwise stamps its own Producer and dates on
 * load), and every indirect object is then visited directly. Nothing here is a
 * guess from the file name or a heuristic on sizes. Each fact is read from an
 * object, and where the PDF format leaves something open (a font listed in a
 * page's resources but never drawn), the drawing operators decide.
 *
 * Runs in a worker (./inspect.worker.ts); this module has no DOM in it, so it
 * is tested directly in Node.
 */
import {
  PDFArray,
  PDFBool,
  PDFDict,
  PDFDocument,
  PDFHexString,
  PDFName,
  PDFNumber,
  PDFRawStream,
  PDFRef,
  PDFSignature,
  PDFStream,
  PDFString,
  decodePDFRawStream,
  type PDFContext,
  type PDFObject,
} from 'pdf-lib';
import { PdfReadError } from '../merge';
import { scanContent } from './content';
import type { PageBox } from './paper';

export type ColourModel = 'rgb' | 'cmyk' | 'gray' | 'spot' | 'lab' | 'other';

export interface ColourSpaceInfo {
  family: string;
  /** Channels, for ICCBased. */
  n?: number;
  model: ColourModel;
  label: string;
}

export interface FontInfo {
  /** The name without a subset prefix. */
  name: string;
  /** As stored, prefix included. */
  baseFont: string;
  type: string;
  embedded: boolean;
  /** Only the glyphs the document uses were embedded (the ABCDEF+ prefix). */
  subset: boolean;
  /** One of the 14 fonts every PDF reader must supply itself. */
  standard14: boolean;
  /** 1-based pages that draw text with it. Empty when nothing on a page does. */
  pages: number[];
}

export interface ImageInfo {
  ref: string;
  width: number;
  height: number;
  bitsPerComponent: number | null;
  /** Null for a stencil mask, which paints in the current colour instead. */
  colourSpace: ColourSpaceInfo | null;
  filter: string;
  bytes: number;
  pages: number[];
}

export interface AttachmentInfo {
  /** Straight from the file. Untrusted: show it as text, never use it as a path. */
  name: string;
  description: string;
  source: 'embedded' | 'annotation';
  /** The page an attachment annotation sits on. */
  page: number | null;
  size: number;
  /** Null when the stream uses a compression this reader cannot undo. */
  data: Uint8Array | null;
}

export interface PageColour {
  page: number;
  spaces: ColourSpaceInfo[];
}

export type SizeKind = 'images' | 'fonts' | 'content' | 'attachments' | 'metadata' | 'other' | 'structure';

export interface LargeObject {
  ref: string;
  kind: SizeKind;
  label: string;
  bytes: number;
}

export interface Feature {
  id: 'xrefStreams' | 'objectStreams' | 'transparency' | 'optionalContent' | 'xmp' | 'embeddedFiles';
  label: string;
  since: string;
}

export interface PdfReport {
  fileSize: number;
  /** From the %PDF-x.y line. */
  header: string | null;
  /** The catalog's /Version, which overrides the header when it is later. */
  catalogVersion: string | null;
  encrypted: boolean;
  pageCount: number;
  pages: PageBox[];
  info: { key: string; value: string }[];
  xmp: { bytes: number } | null;
  /** Every XMP stream in the file: the document's, and any on pages, images or fonts. */
  xmpStreams: number;
  fonts: FontInfo[];
  images: ImageInfo[];
  attachments: AttachmentInfo[];
  formFields: number;
  signatureFields: number;
  tagged: boolean;
  linearized: 'yes' | 'no' | 'stale';
  /** JavaScript actions found anywhere in the file. */
  javascript: number;
  objects: { total: number; byType: { type: string; count: number }[] };
  colour: PageColour[];
  size: { byKind: { kind: SizeKind; bytes: number }[]; largest: LargeObject[] };
  features: Feature[];
}

const name = (o: PDFObject | undefined): string | null => (o instanceof PDFName ? o.decodeText() : null);
const num = (o: PDFObject | undefined): number | null => (o instanceof PDFNumber ? o.asNumber() : null);
const text = (o: PDFObject | undefined): string | null =>
  o instanceof PDFString || o instanceof PDFHexString ? o.decodeText() : o instanceof PDFName ? o.decodeText() : null;
const refTag = (r: PDFRef) => `${r.objectNumber} ${r.generationNumber}`;

const STANDARD_14 = new Set([
  'Times-Roman', 'Times-Bold', 'Times-Italic', 'Times-BoldItalic',
  'Helvetica', 'Helvetica-Bold', 'Helvetica-Oblique', 'Helvetica-BoldOblique',
  'Courier', 'Courier-Bold', 'Courier-Oblique', 'Courier-BoldOblique',
  'Symbol', 'ZapfDingbats',
]);

const DEVICE: Record<string, ColourSpaceInfo> = {
  DeviceRGB: { family: 'DeviceRGB', model: 'rgb', label: 'DeviceRGB' },
  DeviceCMYK: { family: 'DeviceCMYK', model: 'cmyk', label: 'DeviceCMYK' },
  DeviceGray: { family: 'DeviceGray', model: 'gray', label: 'DeviceGray' },
  Pattern: { family: 'Pattern', model: 'other', label: 'Pattern' },
};

const ICC_MODEL: Record<number, [ColourModel, string]> = { 1: ['gray', 'Gray'], 3: ['rgb', 'RGB'], 4: ['cmyk', 'CMYK'] };

export function describeColourSpace(ctx: PDFContext, raw: PDFObject | undefined): ColourSpaceInfo | null {
  const o = raw instanceof PDFRef ? ctx.lookup(raw) : raw;
  const n = name(o);
  if (n) return DEVICE[n] ?? { family: n, model: 'other', label: n };
  if (!(o instanceof PDFArray) || o.size() === 0) return null;
  const family = name(o.lookup(0)) ?? 'Unknown';
  switch (family) {
    case 'ICCBased': {
      const stream = o.lookup(1);
      const channels = stream instanceof PDFStream ? num(stream.dict.lookup(PDFName.of('N'))) : null;
      const [model, word] = (channels !== null && ICC_MODEL[channels]) || ['other', 'unknown'];
      const label = `ICCBased (${channels ?? '?'} channel${channels === 1 ? '' : 's'}, ${word})`;
      return { family, n: channels ?? undefined, model, label };
    }
    case 'Indexed': {
      const base = describeColourSpace(ctx, o.get(1));
      return { family, model: base?.model ?? 'other', label: `Indexed on ${base?.label ?? 'unknown'}` };
    }
    case 'Separation':
      return { family, model: 'spot', label: `Separation (${name(o.lookup(1)) ?? '?'})` };
    case 'DeviceN': {
      const names = o.lookup(1);
      const k = names instanceof PDFArray ? names.size() : 0;
      return { family, model: 'spot', label: `DeviceN (${k} colourants)` };
    }
    case 'CalRGB':
      return { family, model: 'rgb', label: 'CalRGB' };
    case 'CalGray':
      return { family, model: 'gray', label: 'CalGray' };
    case 'Lab':
      return { family, model: 'lab', label: 'Lab' };
    case 'Pattern':
      return DEVICE.Pattern!;
    default:
      return { family, model: 'other', label: family };
  }
}

function decoded(stream: PDFObject | undefined): Uint8Array | null {
  if (!(stream instanceof PDFRawStream)) return null;
  try {
    return decodePDFRawStream(stream).decode();
  } catch {
    // A filter pdf-lib does not implement (JBIG2, say). The caller reports
    // what it could read rather than failing the whole file.
    return null;
  }
}

function filterName(dict: PDFDict): string {
  const f = dict.lookup(PDFName.of('Filter'));
  if (f instanceof PDFName) return f.decodeText();
  if (f instanceof PDFArray) return f.asArray().map((x) => (x instanceof PDFName ? x.decodeText() : '?')).join(', ');
  return 'none';
}

function fontInfo(dict: PDFDict): FontInfo {
  const subtype = name(dict.lookup(PDFName.of('Subtype'))) ?? 'Unknown';
  let base = name(dict.lookup(PDFName.of('BaseFont'))) ?? '';
  let descriptor = dict.lookup(PDFName.of('FontDescriptor'));
  let type = subtype;
  if (subtype === 'Type0') {
    const kids = dict.lookup(PDFName.of('DescendantFonts'));
    const kid = kids instanceof PDFArray ? kids.lookup(0) : undefined;
    if (kid instanceof PDFDict) {
      type = `Type0 (${name(kid.lookup(PDFName.of('Subtype'))) ?? '?'})`;
      descriptor = kid.lookup(PDFName.of('FontDescriptor'));
    }
  }
  if (subtype === 'Type3' && !base) base = name(dict.lookup(PDFName.of('Name'))) ?? 'Type3 font';
  // A Type 3 font's glyphs are drawings inside the file, so it is always embedded.
  const embedded =
    subtype === 'Type3' ||
    (descriptor instanceof PDFDict &&
      ['FontFile', 'FontFile2', 'FontFile3'].some((k) => descriptor.get(PDFName.of(k)) !== undefined));
  const subset = /^[A-Z]{6}\+/.test(base);
  const plain = subset ? base.slice(7) : base;
  return {
    name: plain,
    baseFont: base,
    type,
    embedded,
    subset,
    standard14: !embedded && STANDARD_14.has(plain),
    pages: [],
  };
}

/** The PDF format allows up to this, and real files do not come close; it stops a reference cycle. */
const MAX_FORM_DEPTH = 32;

export async function inspectPdf(bytes: Uint8Array): Promise<PdfReport> {
  let doc: PDFDocument;
  try {
    doc = await PDFDocument.load(bytes, { ignoreEncryption: true, updateMetadata: false });
  } catch {
    throw new PdfReadError('unreadable');
  }
  const ctx = doc.context;
  // Latin-1 keeps one character per byte, so a regex over it is a regex over the file.
  const head = new TextDecoder('latin1').decode(bytes.subarray(0, 1024));
  const raw = new TextDecoder('latin1').decode(bytes);
  const header = /%PDF-(\d\.\d)/.exec(head)?.[1] ?? null;
  const catalogVersion = name(doc.catalog.lookup(PDFName.of('Version')));
  const pdfPages = doc.getPages();
  const pages: PageBox[] = pdfPages.map((p) => {
    const box = p.getCropBox();
    return { width: Math.round(box.width * 100) / 100, height: Math.round(box.height * 100) / 100, rotation: p.getRotation().angle };
  });

  const report: PdfReport = {
    fileSize: bytes.length,
    header,
    catalogVersion,
    encrypted: doc.isEncrypted,
    pageCount: pages.length,
    pages,
    info: [],
    xmp: null,
    xmpStreams: 0,
    fonts: [],
    images: [],
    attachments: [],
    formFields: 0,
    signatureFields: 0,
    tagged: false,
    linearized: 'no',
    javascript: 0,
    objects: { total: 0, byType: [] },
    colour: [],
    size: { byKind: [], largest: [] },
    features: [],
  };
  // Strings and streams in an encrypted file are ciphertext. The page tree is
  // not, so the page count and sizes above are real; everything below would be
  // read from scrambled bytes, so it is not read at all.
  if (doc.isEncrypted) return report;

  const objects = ctx.enumerateIndirectObjects();

  // Info dictionary.
  const info = ctx.lookup(ctx.trailerInfo.Info);
  if (info instanceof PDFDict) {
    for (const [k, v] of info.entries()) {
      const value = text(ctx.lookup(v)) ?? (num(ctx.lookup(v))?.toString() ?? ctx.lookup(v)?.toString() ?? '');
      report.info.push({ key: k.decodeText(), value });
    }
  }
  const xmp = doc.catalog.lookup(PDFName.of('Metadata'));
  if (xmp instanceof PDFRawStream) report.xmp = { bytes: xmp.contents.length };

  // Fonts and images, then which pages use them.
  const fonts = new Map<PDFDict, FontInfo>();
  const images = new Map<PDFRawStream, ImageInfo>();
  const masks = new Set<PDFObject>();
  const descendants = new Set<PDFObject>();
  for (const [, obj] of objects) {
    const dict = obj instanceof PDFDict ? obj : obj instanceof PDFStream ? obj.dict : null;
    if (!dict) continue;
    if (name(dict.lookup(PDFName.of('Type'))) === 'Font') {
      const kids = dict.lookup(PDFName.of('DescendantFonts'));
      if (kids instanceof PDFArray) for (const k of kids.asArray()) descendants.add(ctx.lookup(k)!);
    }
    if (obj instanceof PDFRawStream && name(dict.lookup(PDFName.of('Subtype'))) === 'Image') {
      for (const key of ['SMask', 'Mask']) {
        const m = dict.lookup(PDFName.of(key));
        if (m instanceof PDFStream) masks.add(m);
      }
    }
  }
  const fontOf = (d: PDFDict) => {
    let f = fonts.get(d);
    if (!f) fonts.set(d, (f = fontInfo(d)));
    return f;
  };
  const imageOf = (s: PDFRawStream, ref: string) => {
    let im = images.get(s);
    if (!im) {
      const d = s.dict;
      const stencil = d.lookup(PDFName.of('ImageMask')) instanceof PDFBool && (d.lookup(PDFName.of('ImageMask')) as PDFBool).asBoolean();
      im = {
        ref,
        width: num(d.lookup(PDFName.of('Width'))) ?? 0,
        height: num(d.lookup(PDFName.of('Height'))) ?? 0,
        bitsPerComponent: num(d.lookup(PDFName.of('BitsPerComponent'))),
        colourSpace: stencil ? null : describeColourSpace(ctx, d.get(PDFName.of('ColorSpace'))),
        filter: filterName(d),
        bytes: s.contents.length,
        pages: [],
      };
      images.set(s, im);
    }
    return im;
  };
  const refOf = new Map<PDFObject, PDFRef>();
  for (const [ref, obj] of objects) refOf.set(obj, ref);
  for (const [ref, obj] of objects) {
    if (obj instanceof PDFDict && name(obj.lookup(PDFName.of('Type'))) === 'Font' && !descendants.has(obj)) fontOf(obj);
    if (obj instanceof PDFRawStream && name(obj.dict.lookup(PDFName.of('Subtype'))) === 'Image' && !masks.has(obj)) {
      imageOf(obj, refTag(ref));
    }
  }

  const contentRefs = new Map<PDFObject, number>();
  pdfPages.forEach((page, idx) => {
    const pageNo = idx + 1;
    const spaces = new Map<string, ColourSpaceInfo>();
    const addSpace = (s: ColourSpaceInfo | null) => {
      if (s && !spaces.has(s.label)) spaces.set(s.label, s);
    };
    const sub = (dict: PDFDict | undefined, key: string): PDFDict | undefined => {
      const v = dict?.lookup(PDFName.of(key));
      return v instanceof PDFDict ? v : undefined;
    };
    const visited = new Set<PDFObject>();

    const draw = (content: Uint8Array, resources: PDFDict | undefined, depth: number) => {
      const s = scanContent(content);
      for (const f of s.fonts) {
        const d = sub(resources, 'Font')?.lookup(PDFName.of(f));
        if (d instanceof PDFDict) {
          const info = fontOf(d);
          if (!info.pages.includes(pageNo)) info.pages.push(pageNo);
        }
      }
      for (const dev of s.device) addSpace(DEVICE[dev]!);
      const named = (n: string) =>
        DEVICE[n] ?? describeColourSpace(ctx, sub(resources, 'ColorSpace')?.get(PDFName.of(n)));
      for (const c of s.colourSpaces) addSpace(named(c));
      for (const c of s.inlineSpaces) addSpace(named(c));
      for (const sh of s.shadings) {
        const shading = sub(resources, 'Shading')?.lookup(PDFName.of(sh));
        const d = shading instanceof PDFDict ? shading : shading instanceof PDFStream ? shading.dict : undefined;
        if (d) addSpace(describeColourSpace(ctx, d.get(PDFName.of('ColorSpace'))));
      }
      for (const x of s.xobjects) {
        const raw = sub(resources, 'XObject')?.get(PDFName.of(x));
        const obj = ctx.lookup(raw);
        if (!(obj instanceof PDFRawStream)) continue;
        const kind = name(obj.dict.lookup(PDFName.of('Subtype')));
        if (kind === 'Image') {
          const im = imageOf(obj, raw instanceof PDFRef ? refTag(raw) : 'inline');
          if (!im.pages.includes(pageNo)) im.pages.push(pageNo);
          addSpace(im.colourSpace);
        } else if (kind === 'Form') form(obj, resources, depth);
      }
    };

    const form = (stream: PDFRawStream, inherited: PDFDict | undefined, depth: number) => {
      if (visited.has(stream) || depth > MAX_FORM_DEPTH) return;
      visited.add(stream);
      const content = decoded(stream);
      if (content) draw(content, sub(stream.dict, 'Resources') ?? inherited, depth + 1);
    };

    const resources = page.node.Resources();
    const contents = page.node.Contents();
    const parts: Uint8Array[] = [];
    const streams = contents instanceof PDFArray ? contents.asArray() : contents ? [contents] : [];
    for (const c of streams) {
      const s = ctx.lookup(c);
      if (s) contentRefs.set(s, pageNo);
      const d = decoded(s);
      if (d) parts.push(d);
    }
    // Streams of one page are one program; a newline between parts keeps a
    // token at the end of one from running into the start of the next.
    const joined = new Uint8Array(parts.reduce((n, p) => n + p.length + 1, 0));
    let at = 0;
    for (const p of parts) {
      joined.set(p, at);
      joined[at + p.length] = 0x0a;
      at += p.length + 1;
    }
    draw(joined, resources, 0);

    // Annotation appearances print with the page: a filled form field's text,
    // a stamp, a signature's picture.
    const annots = page.node.Annots();
    for (const a of annots?.asArray() ?? []) {
      const annot = ctx.lookup(a);
      if (!(annot instanceof PDFDict)) continue;
      if (name(annot.lookup(PDFName.of('Subtype'))) === 'FileAttachment') {
        const att = attachmentFrom(ctx, annot.lookup(PDFName.of('FS')), '', 'annotation', pageNo);
        if (att) {
          const desc = text(annot.lookup(PDFName.of('Contents')));
          report.attachments.push({ ...att, description: att.description || desc || '' });
        }
      }
      const normal = sub(annot, 'AP')?.lookup(PDFName.of('N'));
      const appearances = normal instanceof PDFDict ? normal.values().map((v) => ctx.lookup(v)) : [normal];
      for (const ap of appearances) if (ap instanceof PDFRawStream) form(ap, undefined, 0);
    }
    report.colour.push({ page: pageNo, spaces: [...spaces.values()] });
  });

  report.fonts = [...fonts.values()].sort((a, b) => (a.pages[0] ?? Infinity) - (b.pages[0] ?? Infinity));
  report.images = [...images.entries()].filter(([s]) => !masks.has(s)).map(([, im]) => im);

  // Attachments in the EmbeddedFiles name tree, ahead of the annotation ones.
  const names = doc.catalog.lookup(PDFName.of('Names'));
  const tree = names instanceof PDFDict ? names.lookup(PDFName.of('EmbeddedFiles')) : undefined;
  const embedded: AttachmentInfo[] = [];
  const walkTree = (node: PDFObject | undefined, depth: number) => {
    if (!(node instanceof PDFDict) || depth > MAX_FORM_DEPTH) return;
    const pairs = node.lookup(PDFName.of('Names'));
    if (pairs instanceof PDFArray) {
      for (let i = 0; i + 1 < pairs.size(); i += 2) {
        const att = attachmentFrom(ctx, pairs.get(i + 1), text(pairs.lookup(i)) ?? '', 'embedded', null);
        if (att) embedded.push(att);
      }
    }
    const kids = node.lookup(PDFName.of('Kids'));
    if (kids instanceof PDFArray) for (const k of kids.asArray()) walkTree(ctx.lookup(k), depth + 1);
  };
  walkTree(tree, 0);
  report.attachments = [...embedded, ...report.attachments];

  try {
    const fields = doc.getForm().getFields();
    report.formFields = fields.length;
    report.signatureFields = fields.filter((f) => f instanceof PDFSignature).length;
  } catch {
    // A damaged AcroForm: no fields this reader can count.
  }

  const markInfo = doc.catalog.lookup(PDFName.of('MarkInfo'));
  const marked = markInfo instanceof PDFDict && markInfo.lookup(PDFName.of('Marked')) instanceof PDFBool
    ? (markInfo.lookup(PDFName.of('Marked')) as PDFBool).asBoolean()
    : false;
  report.tagged = marked && doc.catalog.get(PDFName.of('StructTreeRoot')) !== undefined;

  // Walk every object once for the things that can sit anywhere.
  let transparency = false;
  const typeCount = new Map<string, number>();
  const fontStreams = new Map<PDFObject, string>();
  const attachmentStreams = new Map<PDFObject, string>();
  const walk = (o: PDFObject | undefined, depth: number) => {
    if (depth > 64 || o === undefined) return;
    if (o instanceof PDFArray) {
      for (const x of o.asArray()) walk(x, depth + 1);
      return;
    }
    const dict = o instanceof PDFDict ? o : o instanceof PDFStream ? o.dict : null;
    if (!dict) return;
    if (name(dict.lookup(PDFName.of('S'))) === 'JavaScript' || dict.get(PDFName.of('JS')) !== undefined) report.javascript++;
    const group = dict.lookup(PDFName.of('Group'));
    if (group instanceof PDFDict && name(group.lookup(PDFName.of('S'))) === 'Transparency') transparency = true;
    if (name(dict.lookup(PDFName.of('Type'))) === 'FontDescriptor') {
      const fontName = name(dict.lookup(PDFName.of('FontName'))) ?? 'font';
      for (const k of ['FontFile', 'FontFile2', 'FontFile3', 'CIDSet']) {
        const s = ctx.lookup(dict.get(PDFName.of(k)));
        if (s) fontStreams.set(s, fontName);
      }
    }
    if (name(dict.lookup(PDFName.of('Type'))) === 'Font') {
      const fontName = name(dict.lookup(PDFName.of('BaseFont'))) ?? 'font';
      for (const k of ['ToUnicode', 'CIDToGIDMap']) {
        const s = ctx.lookup(dict.get(PDFName.of(k)));
        if (s instanceof PDFStream) fontStreams.set(s, fontName);
      }
      const procs = dict.lookup(PDFName.of('CharProcs'));
      if (procs instanceof PDFDict) for (const v of procs.values()) fontStreams.set(ctx.lookup(v)!, fontName);
    }
    const ef = dict.lookup(PDFName.of('EF'));
    if (ef instanceof PDFDict) {
      const label = text(dict.lookup(PDFName.of('UF'))) ?? text(dict.lookup(PDFName.of('F'))) ?? 'attachment';
      for (const v of ef.values()) attachmentStreams.set(ctx.lookup(v)!, label);
    }
    for (const v of dict.values()) if (!(v instanceof PDFRef)) walk(v, depth + 1);
  };

  const sizes: Record<SizeKind, number> = { images: 0, fonts: 0, content: 0, attachments: 0, metadata: 0, other: 0, structure: 0 };
  const streams: LargeObject[] = [];
  let linearizedLength: number | null = null;
  for (const [, obj] of objects) walk(obj, 0);
  for (const [ref, obj] of objects) {
    const dict = obj instanceof PDFDict ? obj : obj instanceof PDFStream ? obj.dict : null;
    if (dict?.get(PDFName.of('Linearized')) !== undefined) linearizedLength = num(dict.lookup(PDFName.of('L')));
    const type = dict ? name(dict.lookup(PDFName.of('Type'))) : null;
    const subtype = dict ? name(dict.lookup(PDFName.of('Subtype'))) : null;
    if (obj instanceof PDFRawStream && subtype === 'Image' && obj.dict.get(PDFName.of('SMask'))) transparency = true;

    let label: string;
    let kind: SizeKind = 'other';
    if (obj instanceof PDFRawStream) {
      if (subtype === 'Image') {
        kind = 'images';
        const w = num(obj.dict.lookup(PDFName.of('Width')));
        const h = num(obj.dict.lookup(PDFName.of('Height')));
        label = masks.has(obj) ? `Image mask ${w} × ${h}` : `Image ${w} × ${h}, ${filterName(obj.dict)}`;
      } else if (fontStreams.has(obj)) {
        kind = 'fonts';
        label = `Font data: ${fontStreams.get(obj)}`;
      } else if (contentRefs.has(obj)) {
        kind = 'content';
        label = `Page ${contentRefs.get(obj)} content`;
      } else if (subtype === 'Form') {
        kind = 'content';
        label = 'Reusable drawing (form XObject)';
      } else if (attachmentStreams.has(obj) || type === 'EmbeddedFile') {
        kind = 'attachments';
        label = `Attachment: ${attachmentStreams.get(obj) ?? 'embedded file'}`;
      } else if (type === 'Metadata') {
        kind = 'metadata';
        label = 'XMP metadata';
        report.xmpStreams++;
      } else {
        label = type ?? subtype ?? 'Stream';
      }
      sizes[kind] += obj.contents.length;
      streams.push({ ref: refTag(ref), kind, label, bytes: obj.contents.length });
    }

    const objType = (() => {
      if (obj instanceof PDFStream) {
        if (subtype === 'Image') return 'Image';
        if (subtype === 'Form') return 'Form XObject';
        if (type === 'Metadata') return 'XMP metadata';
        if (contentRefs.has(obj)) return 'Content stream';
        if (fontStreams.has(obj)) return 'Font data';
        if (attachmentStreams.has(obj) || type === 'EmbeddedFile') return 'Embedded file';
        return type ?? 'Other stream';
      }
      if (obj instanceof PDFDict) {
        if (obj === info) return 'Info';
        return type ?? (dict?.get(PDFName.of('Linearized')) !== undefined ? 'Linearization' : 'Dictionary');
      }
      return obj.constructor.name.replace(/^PDF/, '');
    })();
    typeCount.set(objType, (typeCount.get(objType) ?? 0) + 1);
  }
  sizes.structure = Math.max(0, bytes.length - streams.reduce((s, x) => s + x.bytes, 0));
  report.size = {
    byKind: (Object.keys(sizes) as SizeKind[]).map((kind) => ({ kind, bytes: sizes[kind] })),
    largest: streams.sort((a, b) => b.bytes - a.bytes).slice(0, 10),
  };
  report.objects = {
    total: objects.length,
    byType: [...typeCount.entries()].map(([type, count]) => ({ type, count })).sort((a, b) => b.count - a.count || a.type.localeCompare(b.type)),
  };
  if (linearizedLength !== null) report.linearized = linearizedLength === bytes.length ? 'yes' : 'stale';

  // Features with a minimum version. Cross-reference and object streams are
  // read from the raw bytes because pdf-lib unpacks them on load and keeps
  // neither; their dictionaries are never compressed, so the match is exact.
  const features: Feature[] = [];
  if (/\/Type\s*\/XRef\b/.test(raw)) features.push({ id: 'xrefStreams', label: 'Cross-reference streams', since: '1.5' });
  if (/\/Type\s*\/ObjStm\b/.test(raw)) features.push({ id: 'objectStreams', label: 'Compressed object streams', since: '1.5' });
  if (transparency) features.push({ id: 'transparency', label: 'Transparency (soft masks or groups)', since: '1.4' });
  if (doc.catalog.get(PDFName.of('OCProperties'))) features.push({ id: 'optionalContent', label: 'Layers (optional content)', since: '1.5' });
  if (report.xmpStreams > 0) features.push({ id: 'xmp', label: 'XMP metadata streams', since: '1.4' });
  if (report.attachments.length > 0) features.push({ id: 'embeddedFiles', label: 'Embedded files', since: '1.3' });
  report.features = features;

  return report;
}

function attachmentFrom(
  ctx: PDFContext,
  spec: PDFObject | undefined,
  key: string,
  source: AttachmentInfo['source'],
  page: number | null,
): Omit<AttachmentInfo, 'description'> & { description: string } | null {
  const fs = ctx.lookup(spec);
  if (!(fs instanceof PDFDict)) return null;
  const ef = fs.lookup(PDFName.of('EF'));
  if (!(ef instanceof PDFDict)) return null;
  const stream = ctx.lookup(ef.get(PDFName.of('UF')) ?? ef.get(PDFName.of('F')));
  if (!(stream instanceof PDFRawStream)) return null;
  const data = decoded(stream);
  const params = stream.dict.lookup(PDFName.of('Params'));
  const declared = params instanceof PDFDict ? num(params.lookup(PDFName.of('Size'))) : null;
  return {
    name: text(fs.lookup(PDFName.of('UF'))) ?? text(fs.lookup(PDFName.of('F'))) ?? key ?? 'attachment',
    description: text(fs.lookup(PDFName.of('Desc'))) ?? '',
    source,
    page,
    size: data?.length ?? declared ?? stream.contents.length,
    data,
  };
}
