import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { PDFDocument, PDFName, PDFString } from 'pdf-lib';
import { stripMetadata, flattenForm } from './clean';
import { inspectPdf } from './inspect';
import { PdfReadError } from '../merge';

const fixture = () => new Uint8Array(readFileSync(resolve(__dirname, '../../../../tests/e2e/fixtures/sample-4p.pdf')));
const latin1 = (b: Uint8Array) => new TextDecoder('latin1').decode(b);

describe('stripMetadata', () => {
  it('removes the Info dictionary and saves nothing in its place', async () => {
    const { bytes, removed } = await stripMetadata(fixture());
    expect(removed).toEqual({ infoEntries: 6, xmpStreams: 0, orphans: 0 });
    const after = await inspectPdf(bytes);
    expect(after.info).toEqual([]);
    expect(after.pageCount).toBe(4);
    expect(latin1(bytes)).not.toMatch(/\/Info|\/Producer|\/Author/);
  });

  it('removes XMP from the catalog and from anything else that carries it', async () => {
    const doc = await PDFDocument.create();
    const page = doc.addPage();
    const ctx = doc.context;
    doc.catalog.set(PDFName.of('Metadata'), ctx.register(ctx.stream('<x:xmpmeta>Ada</x:xmpmeta>', { Type: 'Metadata', Subtype: 'XML' })));
    page.node.set(PDFName.of('Metadata'), ctx.register(ctx.stream('<x:xmpmeta>Bob</x:xmpmeta>', { Type: 'Metadata', Subtype: 'XML' })));
    const { bytes, removed } = await stripMetadata(await doc.save({ useObjectStreams: false }));
    expect(removed.xmpStreams).toBe(2);
    const after = await inspectPdf(bytes);
    expect(after.xmp).toBeNull();
    expect(after.xmpStreams).toBe(0);
    expect(latin1(bytes)).not.toContain('xmpmeta');
  });

  it('drops objects nothing refers to any more, such as text an earlier edit left behind', async () => {
    const doc = await PDFDocument.create();
    doc.addPage();
    doc.context.register(doc.context.obj({ Leftover: PDFString.of('old draft text') }));
    const { bytes, removed } = await stripMetadata(await doc.save({ useObjectStreams: false }));
    expect(removed.orphans).toBe(1);
    expect(latin1(bytes)).not.toContain('old draft text');
  });

  it('refuses an encrypted file', async () => {
    const doc = await PDFDocument.create();
    doc.addPage();
    doc.context.trailerInfo.Encrypt = doc.context.register(doc.context.obj({ Filter: 'Standard' }));
    await expect(stripMetadata(await doc.save())).rejects.toBeInstanceOf(PdfReadError);
  });
});

describe('flattenForm', () => {
  it('turns fields into page content and leaves no form behind', async () => {
    const doc = await PDFDocument.create();
    const page = doc.addPage();
    const field = doc.getForm().createTextField('name');
    field.setText('Ada Example');
    field.addToPage(page, { x: 50, y: 600 });
    doc.getForm().createCheckBox('agree').addToPage(page, { x: 50, y: 500 });
    const out = await flattenForm(await doc.save());
    expect(out.fields).toBe(2);
    const after = await inspectPdf(out.bytes!);
    expect(after.formFields).toBe(0);
    // The typed value is still on the page, now as drawing.
    expect(after.fonts.some((f) => f.name === 'Helvetica' && f.pages.includes(1))).toBe(true);
  });

  it('reports a file with no fields instead of saving a copy', async () => {
    const out = await flattenForm(fixture());
    expect(out).toEqual({ fields: 0, signatures: 0, bytes: null });
  });
});
