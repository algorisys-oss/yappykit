/**
 * The pictures stored inside a PDF, as files.
 *
 * A PDF keeps each picture as an image object: its samples, compressed with
 * one of a handful of filters, plus a description of their colours. Two of
 * those filters ARE image files: DCTDecode is a JPEG and JPXDecode is a JPEG
 * 2000, byte for byte. Those are handed over exactly as stored, so nothing is
 * lost and the file is as large as it was when it went in.
 *
 * Everything else (Flate, LZW, run-length, uncompressed) is raw samples with
 * no file format around them. Those are decoded here, turned into RGBA and
 * written as PNG, which is lossless, so the pixels are still exactly what the
 * PDF holds. A soft mask (SMask) becomes the PNG's transparency.
 *
 * Fax-style black and white (CCITT, JBIG2) needs a decoder pdf-lib does not
 * have, and Lab or multi-ink colour cannot be turned into RGB honestly without
 * colour management, so those are listed as skipped with the reason.
 *
 * Images are found through each page's resources, forms inside forms
 * included, so each is named for the first page that uses it, and an image
 * drawn many times comes out once. Pure apart from the PNG encoder it is
 * given, so it runs in a worker and in tests.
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
  PDFStream,
  PDFString,
  decodePDFRawStream,
  type PDFContext,
  type PDFObject,
} from 'pdf-lib';
import type { Raster } from '../../image/pixels/raster';
import { ENCRYPTED, UNREADABLE } from '../inspect/protocol';

export type Space =
  | { kind: 'gray' }
  | { kind: 'rgb' }
  | { kind: 'cmyk' }
  /** One ink, shown as grey: 0 is no ink (white), full tint is black. */
  | { kind: 'separation' }
  | { kind: 'indexed'; base: 'gray' | 'rgb' | 'cmyk'; table: Uint8Array };

export interface Sampled {
  width: number;
  height: number;
  bpc: number;
  space: Space;
  data: Uint8Array;
  /** A /Decode array of [1 0 ...]: the samples are stored inverted. */
  decodeInvert: boolean;
}

export interface PdfImage {
  name: string;
  page: number;
  width: number;
  height: number;
  /** True when the bytes are the file exactly as stored in the PDF. */
  stored: boolean;
  format: 'JPEG' | 'JPEG 2000' | 'PNG';
  bytes: Uint8Array;
  note?: string;
}

export interface Skipped {
  page: number;
  width: number;
  height: number;
  reason: string;
}

export interface PdfImages {
  images: PdfImage[];
  skipped: Skipped[];
  pages: number;
}

/** Past this, one decoded picture would need more memory than a phone tab can spare. */
export const MAX_PIXELS = 50_000_000;
const MAX_FORM_DEPTH = 12;

const CHANNELS: Record<Space['kind'], number> = { gray: 1, rgb: 3, cmyk: 4, separation: 1, indexed: 1 };

/** Undo a Flate/LZW predictor. 2 is TIFF; 10 to 15 are the PNG row filters. */
export function unpredict(data: Uint8Array, p: { predictor: number; colors: number; bpc: number; columns: number }): Uint8Array {
  if (p.predictor < 2) return data;
  const bpp = Math.max(1, Math.ceil((p.colors * p.bpc) / 8));
  const rowBytes = Math.ceil((p.colors * p.bpc * p.columns) / 8);
  if (p.predictor === 2) {
    // Byte-wise differences only make sense at 8 bits; other depths are rare enough to pass through.
    if (p.bpc !== 8) return data;
    const out = new Uint8Array(data);
    for (let row = 0; row * rowBytes < out.length; row++)
      for (let i = row * rowBytes + bpp; i < Math.min(out.length, (row + 1) * rowBytes); i++) out[i] = (out[i]! + out[i - bpp]!) & 255;
    return out;
  }
  const rows = Math.floor(data.length / (rowBytes + 1));
  const out = new Uint8Array(rows * rowBytes);
  for (let r = 0; r < rows; r++) {
    const type = data[r * (rowBytes + 1)]!;
    const src = r * (rowBytes + 1) + 1;
    const at = r * rowBytes;
    for (let i = 0; i < rowBytes; i++) {
      const raw = data[src + i]!;
      const left = i >= bpp ? out[at + i - bpp]! : 0;
      const up = r > 0 ? out[at - rowBytes + i]! : 0;
      const upLeft = r > 0 && i >= bpp ? out[at - rowBytes + i - bpp]! : 0;
      let v = raw;
      if (type === 1) v = raw + left;
      else if (type === 2) v = raw + up;
      else if (type === 3) v = raw + ((left + up) >> 1);
      else if (type === 4) {
        const pa = Math.abs(up - upLeft);
        const pb = Math.abs(left - upLeft);
        const pc = Math.abs(left + up - 2 * upLeft);
        v = raw + (pa <= pb && pa <= pc ? left : pb <= pc ? up : upLeft);
      }
      out[at + i] = v & 255;
    }
  }
  return out;
}

/** Samples of any depth, one row at a time; each row starts on a byte. */
function sampleReader(s: Sampled) {
  const per = CHANNELS[s.space.kind];
  const rowBytes = Math.ceil((s.width * per * s.bpc) / 8);
  return (x: number, y: number, c: number): number => {
    const index = x * per + c;
    const base = y * rowBytes;
    if (s.bpc === 8) return s.data[base + index] ?? 0;
    if (s.bpc === 16) return s.data[base + index * 2] ?? 0;
    const bit = index * s.bpc;
    const byte = s.data[base + (bit >> 3)] ?? 0;
    return (byte >> (8 - s.bpc - (bit & 7))) & ((1 << s.bpc) - 1);
  };
}

const cmykToRgb = (c: number, m: number, y: number, k: number): [number, number, number] => [
  Math.round(255 - Math.min(255, c + k)),
  Math.round(255 - Math.min(255, m + k)),
  Math.round(255 - Math.min(255, y + k)),
];

export function toRgba(s: Sampled): Raster {
  const read = sampleReader(s);
  const max = s.bpc === 16 ? 255 : (1 << s.bpc) - 1;
  const level = (v: number) => {
    const scaled = s.bpc === 8 || s.bpc === 16 ? v : Math.round((v * 255) / max);
    return s.decodeInvert ? 255 - scaled : scaled;
  };
  const out = new Uint8ClampedArray(s.width * s.height * 4);
  for (let y = 0; y < s.height; y++)
    for (let x = 0; x < s.width; x++) {
      const o = (y * s.width + x) * 4;
      let rgb: [number, number, number];
      const sp = s.space;
      if (sp.kind === 'indexed') {
        const i = read(x, y, 0);
        const n = CHANNELS[sp.base];
        const t = sp.table;
        rgb =
          sp.base === 'gray'
            ? [t[i] ?? 0, t[i] ?? 0, t[i] ?? 0]
            : sp.base === 'rgb'
              ? [t[i * n] ?? 0, t[i * n + 1] ?? 0, t[i * n + 2] ?? 0]
              : cmykToRgb(t[i * n] ?? 0, t[i * n + 1] ?? 0, t[i * n + 2] ?? 0, t[i * n + 3] ?? 0);
      } else if (sp.kind === 'rgb') rgb = [level(read(x, y, 0)), level(read(x, y, 1)), level(read(x, y, 2))];
      else if (sp.kind === 'cmyk') rgb = cmykToRgb(level(read(x, y, 0)), level(read(x, y, 1)), level(read(x, y, 2)), level(read(x, y, 3)));
      else {
        const g = sp.kind === 'separation' ? 255 - level(read(x, y, 0)) : level(read(x, y, 0));
        rgb = [g, g, g];
      }
      out[o] = rgb[0];
      out[o + 1] = rgb[1];
      out[o + 2] = rgb[2];
      out[o + 3] = 255;
    }
  return { width: s.width, height: s.height, data: out };
}

const nameOf = (o: PDFObject | undefined) => (o instanceof PDFName ? o.decodeText() : null);
const numOf = (o: PDFObject | undefined) => (o instanceof PDFNumber ? o.asNumber() : null);

function filtersOf(dict: PDFDict): string[] {
  const f = dict.lookup(PDFName.of('Filter'));
  if (f instanceof PDFName) return [f.decodeText()];
  if (f instanceof PDFArray) return f.asArray().map((x) => nameOf(x) ?? '?');
  return [];
}

function bytesOf(ctx: PDFContext, o: PDFObject | undefined): Uint8Array | null {
  const v = ctx.lookup(o);
  if (v instanceof PDFString || v instanceof PDFHexString) return v.asBytes();
  if (v instanceof PDFRawStream) return decodePDFRawStream(v).decode();
  return null;
}

type SpaceResult = { space: Space } | { refused: string };

function spaceOf(ctx: PDFContext, raw: PDFObject | undefined): SpaceResult {
  const o = ctx.lookup(raw);
  const n = nameOf(o);
  if (n === 'DeviceGray' || n === 'CalGray' || n === 'G') return { space: { kind: 'gray' } };
  if (n === 'DeviceRGB' || n === 'CalRGB' || n === 'RGB') return { space: { kind: 'rgb' } };
  if (n === 'DeviceCMYK' || n === 'CMYK') return { space: { kind: 'cmyk' } };
  if (o instanceof PDFArray && o.size() > 0) {
    const family = nameOf(o.lookup(0));
    if (family === 'CalGray') return { space: { kind: 'gray' } };
    if (family === 'CalRGB') return { space: { kind: 'rgb' } };
    if (family === 'ICCBased') {
      const s = o.lookup(1);
      const channels = s instanceof PDFStream ? numOf(s.dict.lookup(PDFName.of('N'))) : null;
      if (channels === 1) return { space: { kind: 'gray' } };
      if (channels === 3) return { space: { kind: 'rgb' } };
      if (channels === 4) return { space: { kind: 'cmyk' } };
    }
    if (family === 'Separation') return { space: { kind: 'separation' } };
    if (family === 'Indexed') {
      const base = spaceOf(ctx, o.get(1));
      const table = bytesOf(ctx, o.get(3));
      if ('space' in base && table && (base.space.kind === 'gray' || base.space.kind === 'rgb' || base.space.kind === 'cmyk')) {
        return { space: { kind: 'indexed', base: base.space.kind, table } };
      }
      return { refused: 'its palette uses a colour space this tool cannot convert' };
    }
    if (family === 'Lab') return { refused: 'it uses Lab colour, which needs colour management to show correctly' };
    if (family === 'DeviceN') return { refused: 'it is made of several named inks, which cannot be turned into RGB without the printer’s recipe' };
  }
  return { refused: 'it uses a colour space this tool does not know' };
}

const isTrue = (o: PDFObject | undefined) => o instanceof PDFBool && o.asBoolean();

/** The samples with every filter undone, or why not. */
function samplesOf(stream: PDFRawStream, width: number, colors: number, bpc: number): Uint8Array {
  const data = decodePDFRawStream(stream).decode();
  const parms = stream.dict.lookup(PDFName.of('DecodeParms'));
  const p = parms instanceof PDFDict ? parms : parms instanceof PDFArray ? parms.lookup(parms.size() - 1) : undefined;
  if (!(p instanceof PDFDict)) return data;
  return unpredict(data, {
    predictor: numOf(p.lookup(PDFName.of('Predictor'))) ?? 1,
    colors: numOf(p.lookup(PDFName.of('Colors'))) ?? colors,
    bpc: numOf(p.lookup(PDFName.of('BitsPerComponent'))) ?? bpc,
    columns: numOf(p.lookup(PDFName.of('Columns'))) ?? width,
  });
}

/** An alpha channel from an SMask or a stencil Mask, sized to the image by nearest neighbour. */
function alphaFrom(dict: PDFDict, width: number, height: number): Uint8Array | null {
  const smask = dict.lookup(PDFName.of('SMask'));
  const mask = dict.lookup(PDFName.of('Mask'));
  const stencil = mask instanceof PDFRawStream ? mask : null;
  const source = smask instanceof PDFRawStream ? smask : stencil;
  if (!source) return null;
  const d = source.dict;
  const w = numOf(d.lookup(PDFName.of('Width'))) ?? 0;
  const h = numOf(d.lookup(PDFName.of('Height'))) ?? 0;
  const bpc = source === stencil ? 1 : numOf(d.lookup(PDFName.of('BitsPerComponent'))) ?? 8;
  if (!w || !h || filtersOf(d).some((f) => f === 'DCTDecode' || f === 'JPXDecode' || f === 'JBIG2Decode' || f === 'CCITTFaxDecode')) return null;
  let grey: Raster;
  try {
    const decodeArr = d.lookup(PDFName.of('Decode'));
    const invert = decodeArr instanceof PDFArray && numOf(decodeArr.lookup(0)) === 1;
    grey = toRgba({ width: w, height: h, bpc, space: { kind: 'gray' }, data: samplesOf(source, w, 1, bpc), decodeInvert: invert });
  } catch {
    return null;
  }
  const alpha = new Uint8Array(width * height);
  for (let y = 0; y < height; y++)
    for (let x = 0; x < width; x++) {
      const v = grey.data[(Math.floor((y * h) / height) * w + Math.floor((x * w) / width)) * 4]!;
      // A stencil paints where its sample is 0, so the image shows there.
      alpha[y * width + x] = source === stencil ? 255 - v : v;
    }
  return alpha;
}

type Found = { stream: PDFRawStream; page: number };

/** Every image drawn by a page, through its resources and forms inside forms, each once. */
function findImages(doc: PDFDocument): Found[] {
  const ctx = doc.context;
  const seen = new Set<PDFRawStream>();
  const found: Found[] = [];
  doc.getPages().forEach((page, i) => {
    const visited = new Set<PDFObject>();
    const walk = (resources: PDFDict | undefined, depth: number) => {
      const xo = resources?.lookup(PDFName.of('XObject'));
      if (!(xo instanceof PDFDict)) return;
      for (const [, ref] of xo.entries()) {
        const obj = ctx.lookup(ref);
        if (!(obj instanceof PDFRawStream)) continue;
        const kind = nameOf(obj.dict.lookup(PDFName.of('Subtype')));
        if (kind === 'Image' && !seen.has(obj)) {
          seen.add(obj);
          found.push({ stream: obj, page: i + 1 });
        } else if (kind === 'Form' && !visited.has(obj) && depth < MAX_FORM_DEPTH) {
          visited.add(obj);
          const own = obj.dict.lookup(PDFName.of('Resources'));
          walk(own instanceof PDFDict ? own : resources, depth + 1);
        }
      }
    };
    walk(page.node.Resources(), 0);
  });
  return found;
}

/** The stored bytes of a JPEG or JPEG 2000, with any outer filters in front of it undone. */
function storedBytes(ctx: PDFContext, stream: PDFRawStream, filters: string[]): Uint8Array {
  if (filters.length === 1) return stream.contents;
  const dict = stream.dict.clone(ctx);
  dict.set(PDFName.of('Filter'), ctx.obj(filters.slice(0, -1)));
  dict.delete(PDFName.of('DecodeParms'));
  return decodePDFRawStream(PDFRawStream.of(dict, stream.contents)).decode();
}

export async function extractImages(
  bytes: Uint8Array,
  sourceName: string,
  encodePng: (r: Raster) => Promise<Uint8Array>,
): Promise<PdfImages> {
  let doc: PDFDocument;
  try {
    doc = await PDFDocument.load(bytes, { ignoreEncryption: true, updateMetadata: false });
  } catch {
    throw new Error(UNREADABLE);
  }
  // Every stream in an encrypted file is ciphertext, pictures included.
  if (doc.isEncrypted) throw new Error(ENCRYPTED);
  const ctx = doc.context;
  const stem = sourceName.replace(/\.pdf$/i, '') || 'document';
  const out: PdfImages = { images: [], skipped: [], pages: doc.getPageCount() };
  const perPage = new Map<number, number>();

  for (const { stream, page } of findImages(doc)) {
    const d = stream.dict;
    const width = numOf(d.lookup(PDFName.of('Width'))) ?? 0;
    const height = numOf(d.lookup(PDFName.of('Height'))) ?? 0;
    const skip = (reason: string) => out.skipped.push({ page, width, height, reason });
    if (width < 1 || height < 1) {
      skip('its size is missing from the file');
      continue;
    }
    const k = (perPage.get(page) ?? 0) + 1;
    const name = (ext: string) => `${stem}-p${page}-${k}.${ext}`;
    const filters = filtersOf(d);
    const last = filters[filters.length - 1];
    const stencil = isTrue(d.lookup(PDFName.of('ImageMask')));
    const space = stencil ? null : spaceOf(ctx, d.get(PDFName.of('ColorSpace')));

    try {
      if (last === 'DCTDecode' || last === 'JPXDecode') {
        const jpeg = last === 'DCTDecode';
        const notes: string[] = [];
        if (jpeg && space && 'space' in space && space.space.kind === 'cmyk') {
          notes.push('A CMYK JPEG, made for print. Photo editors open it; some viewers show its colours wrongly.');
        }
        if (!jpeg) notes.push('JPEG 2000 opens in photo editors such as GIMP, but not in most browsers.');
        if (d.lookup(PDFName.of('SMask')) || d.lookup(PDFName.of('Mask'))) {
          notes.push('Its transparency is stored separately in the PDF and is not part of this file.');
        }
        out.images.push({
          name: name(jpeg ? 'jpg' : 'jp2'),
          page,
          width,
          height,
          stored: true,
          format: jpeg ? 'JPEG' : 'JPEG 2000',
          bytes: storedBytes(ctx, stream, filters),
          ...(notes.length ? { note: notes.join(' ') } : {}),
        });
        perPage.set(page, k);
        continue;
      }
      if (filters.includes('JBIG2Decode') || filters.includes('CCITTFaxDecode')) {
        skip(`it is stored as fax-style black and white (${filters.includes('JBIG2Decode') ? 'JBIG2' : 'CCITT'}), which this tool cannot decode`);
        continue;
      }
      if (space && 'refused' in space) {
        skip(space.refused);
        continue;
      }
      if (width * height > MAX_PIXELS) {
        skip('it is too large to decode in a browser tab');
        continue;
      }
      const bpc = stencil ? 1 : numOf(d.lookup(PDFName.of('BitsPerComponent'))) ?? 8;
      const sp: Space = space && 'space' in space ? space.space : { kind: 'gray' };
      const decodeArr = d.lookup(PDFName.of('Decode'));
      const invert = decodeArr instanceof PDFArray && numOf(decodeArr.lookup(0)) === 1 && numOf(decodeArr.lookup(1)) === 0;
      const samples = samplesOf(stream, width, CHANNELS[sp.kind], bpc);
      const raster = toRgba({ width, height, bpc, space: sp, data: samples, decodeInvert: invert });
      if (stencil) {
        // A stencil is a shape painted in whatever colour the page set: black on clear is the honest default.
        for (let i = 0; i < width * height; i++) {
          const painted = raster.data[i * 4] === 0;
          raster.data.set([0, 0, 0, painted ? 255 : 0], i * 4);
        }
      } else {
        const alpha = alphaFrom(d, width, height);
        if (alpha) for (let i = 0; i < alpha.length; i++) raster.data[i * 4 + 3] = alpha[i]!;
      }
      const notes: string[] = [];
      if (stencil) notes.push('A one-colour shape; the PDF paints it in a colour set on the page, so it is saved as black on clear.');
      if (sp.kind === 'cmyk' || (sp.kind === 'indexed' && sp.base === 'cmyk')) notes.push('Converted from print colours (CMYK) without a colour profile, so colours may be slightly off.');
      if (sp.kind === 'separation') notes.push('A single spot ink, saved as shades of grey.');
      out.images.push({
        name: name('png'),
        page,
        width,
        height,
        stored: false,
        format: 'PNG',
        bytes: await encodePng(raster),
        ...(notes.length ? { note: notes.join(' ') } : {}),
      });
      perPage.set(page, k);
    } catch {
      skip('its data could not be decoded; the file may be damaged here');
    }
  }
  return out;
}
