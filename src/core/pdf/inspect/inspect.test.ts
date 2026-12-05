import { describe, it, expect, beforeAll } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { PDFDocument, PDFName, PDFNumber, StandardFonts, cmyk, drawObject, PageSizes } from 'pdf-lib';
import { inspectPdf, type PdfReport } from './inspect';
import { PdfReadError } from '../merge';

const fixture = () => new Uint8Array(readFileSync(resolve(__dirname, '../../../../tests/e2e/fixtures/sample-4p.pdf')));

describe('inspectPdf on the four-page fixture', () => {
  let r: PdfReport;
  beforeAll(async () => {
    r = await inspectPdf(fixture());
  });

  it('reads the header version, pages and sizes', () => {
    expect(r.header).toBe('1.7');
    expect(r.catalogVersion).toBeNull();
    expect(r.encrypted).toBe(false);
    expect(r.pageCount).toBe(4);
    expect(r.pages[0]).toEqual({ width: 595.28, height: 841.89, rotation: 0 });
  });

  it('decodes the Info dictionary, and finds no XMP', () => {
    const info = Object.fromEntries(r.info.map((e) => [e.key, e.value]));
    expect(info).toMatchObject({
      Title: 'Sample Report',
      Author: 'Ada Example',
      Creator: 'YappyKit fixture',
      Producer: 'pdf-lib',
    });
    expect(r.xmp).toBeNull();
  });

  it('lists Helvetica once, not embedded, on the pages that draw with it', () => {
    expect(r.fonts).toHaveLength(1);
    expect(r.fonts[0]).toMatchObject({
      name: 'Helvetica',
      subset: false,
      type: 'Type1',
      embedded: false,
      standard14: true,
      pages: [1, 2, 4],
    });
  });

  it('finds nothing it does not have', () => {
    expect(r.images).toEqual([]);
    expect(r.attachments).toEqual([]);
    expect(r.formFields).toBe(0);
    expect(r.tagged).toBe(false);
    expect(r.linearized).toBe('no');
    expect(r.javascript).toBe(0);
  });

  it('reads the colour each page sets', () => {
    expect(r.colour.map((p) => p.spaces.map((s) => s.label))).toEqual([['DeviceRGB'], ['DeviceRGB'], [], ['DeviceRGB']]);
  });

  it('names the features that set a minimum version', () => {
    expect(r.features.map((f) => f.id).sort()).toEqual(['objectStreams', 'xrefStreams']);
    expect(r.features.every((f) => f.since === '1.5')).toBe(true);
  });

  it('accounts for every byte of the file', () => {
    const total = r.size.byKind.reduce((s, k) => s + k.bytes, 0);
    expect(total).toBe(r.fileSize);
    expect(r.size.byKind.find((k) => k.kind === 'content')!.bytes).toBe(209 + 210 + 210);
    expect(r.size.largest[0]).toMatchObject({ kind: 'content', bytes: 210 });
  });

  it('counts the objects by type', () => {
    const byType = Object.fromEntries(r.objects.byType.map((t) => [t.type, t.count]));
    expect(byType).toMatchObject({ Page: 4, Pages: 1, Catalog: 1, Font: 1, 'Content stream': 3 });
  });
});

async function richPdf(): Promise<Uint8Array> {
  const doc = await PDFDocument.create();
  doc.setTitle('Rich');
  const ctx = doc.context;
  const p1 = doc.addPage(PageSizes.A4);
  const helv = await doc.embedFont(StandardFonts.Helvetica);
  p1.drawText('Hello', { x: 50, y: 700, size: 12, font: helv, color: cmyk(0, 0, 0, 1) });

  // A subset TrueType font with a font file, as a real producer writes it.
  const file = ctx.register(ctx.flateStream(new Uint8Array(500)));
  const descriptor = ctx.register(ctx.obj({ Type: 'FontDescriptor', FontName: 'ABCDEF+Arial', FontFile2: file }));
  const arial = ctx.register(
    ctx.obj({ Type: 'Font', Subtype: 'TrueType', BaseFont: 'ABCDEF+Arial', FontDescriptor: descriptor }),
  );
  const p2 = doc.addPage([792, 612]);
  const key = p2.node.newFontDictionary('Arial', arial);
  p2.pushOperators();
  p2.node.addContentStream(ctx.register(ctx.flateStream(`BT /${key.asString().slice(1)} 10 Tf (x) Tj ET`)));

  // A CMYK image with a soft mask, drawn on page 2.
  const mask = ctx.register(
    ctx.stream(new Uint8Array(4), { Type: 'XObject', Subtype: 'Image', Width: 2, Height: 2, ColorSpace: 'DeviceGray', BitsPerComponent: 8 }),
  );
  const icc = ctx.register(ctx.stream(new Uint8Array(10), { N: 4 }));
  const img = ctx.register(
    ctx.stream(new Uint8Array(16), {
      Type: 'XObject',
      Subtype: 'Image',
      Width: 2,
      Height: 2,
      ColorSpace: ctx.obj([PDFName.of('ICCBased'), icc]),
      BitsPerComponent: 8,
      SMask: mask,
    }),
  );
  const imKey = p2.node.newXObject('Im', img);
  p2.pushOperators(drawObject(imKey));

  doc.getForm().createTextField('name').addToPage(p1, { x: 50, y: 600 });
  await doc.attach(btoa('secret notes'), '../evil\u0000name.txt', { mimeType: 'text/plain', description: 'Notes' });
  doc.addJavaScript('hello', 'app.alert(1)');

  const xmp = ctx.register(ctx.stream('<x:xmpmeta/>', { Type: 'Metadata', Subtype: 'XML' }));
  doc.catalog.set(PDFName.of('Metadata'), xmp);
  doc.catalog.set(PDFName.of('MarkInfo'), ctx.obj({ Marked: true }));
  doc.catalog.set(PDFName.of('StructTreeRoot'), ctx.register(ctx.obj({ Type: 'StructTreeRoot' })));
  doc.catalog.set(PDFName.of('Version'), PDFName.of('1.6'));
  return doc.save();
}

describe('inspectPdf on a document that has everything', () => {
  let r: PdfReport;
  beforeAll(async () => {
    r = await inspectPdf(await richPdf());
  });

  it('reads the catalog version over the header', () => {
    expect(r.catalogVersion).toBe('1.6');
  });

  it('tells embedded subset fonts from standard ones', () => {
    const arial = r.fonts.find((f) => f.name === 'Arial')!;
    expect(arial).toMatchObject({ baseFont: 'ABCDEF+Arial', subset: true, embedded: true, type: 'TrueType', pages: [2] });
    expect(r.fonts.find((f) => f.name === 'Helvetica')!.pages).toEqual([1]);
  });

  it('counts the image once, not its mask, and reads its ICC colour space', () => {
    expect(r.images).toHaveLength(1);
    expect(r.images[0]).toMatchObject({ width: 2, height: 2, pages: [2] });
    expect(r.images[0]!.colourSpace).toMatchObject({ family: 'ICCBased', n: 4, model: 'cmyk', label: 'ICCBased (4 channels, CMYK)' });
  });

  it('reads page colour from the operators and the images drawn', () => {
    // The RGB on page 1 is the text field's appearance: pdf-lib draws its box and text in RGB.
    expect(r.colour[0]!.spaces.map((s) => s.label)).toEqual(['DeviceCMYK', 'DeviceRGB']);
    expect(r.colour[1]!.spaces.map((s) => s.label)).toEqual(['ICCBased (4 channels, CMYK)']);
  });

  it('finds the attachment with its untrusted name and its bytes', () => {
    expect(r.attachments).toHaveLength(1);
    const a = r.attachments[0]!;
    expect(a.name).toBe('../evil\u0000name.txt');
    expect(a.source).toBe('embedded');
    expect(a.description).toBe('Notes');
    expect(new TextDecoder().decode(a.data!)).toBe('secret notes');
    expect(a.size).toBe(12);
  });

  it('counts the form field, the JavaScript, XMP and tagging', () => {
    expect(r.formFields).toBe(1);
    expect(r.javascript).toBeGreaterThan(0);
    expect(r.xmp).toEqual({ bytes: 12 });
    expect(r.tagged).toBe(true);
  });

  it('puts image, font and attachment bytes in their own kinds', () => {
    const by = Object.fromEntries(r.size.byKind.map((k) => [k.kind, k.bytes]));
    expect(by.images).toBe(16 + 4);
    expect(by.fonts).toBeGreaterThan(0);
    expect(by.attachments).toBeGreaterThan(0);
    expect(by.metadata).toBe(12);
  });

  it('notes the features and the version they need', () => {
    const ids = r.features.map((f) => f.id);
    expect(ids).toEqual(expect.arrayContaining(['transparency', 'xmp', 'embeddedFiles']));
  });
});

describe('inspectPdf on awkward files', () => {
  it('refuses a file that is not a PDF', async () => {
    await expect(inspectPdf(new TextEncoder().encode('hello'))).rejects.toBeInstanceOf(PdfReadError);
  });

  it('says a PDF is encrypted, and still counts its pages', async () => {
    const doc = await PDFDocument.create();
    doc.addPage();
    doc.addPage();
    doc.context.trailerInfo.Encrypt = doc.context.register(doc.context.obj({ Filter: 'Standard', V: 5 }));
    const r = await inspectPdf(await doc.save());
    expect(r.encrypted).toBe(true);
    expect(r.pageCount).toBe(2);
    expect(r.fonts).toEqual([]);
  });

  it('calls a linearization dictionary stale when the file length no longer matches', async () => {
    const doc = await PDFDocument.create();
    doc.addPage();
    doc.context.register(doc.context.obj({ Linearized: 1, L: PDFNumber.of(123) }));
    expect((await inspectPdf(await doc.save())).linearized).toBe('stale');
  });
});
