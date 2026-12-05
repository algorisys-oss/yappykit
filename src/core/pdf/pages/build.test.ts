import { describe, it, expect } from 'vitest';
import { PDFDocument, PDFHexString, PDFName, PDFString, degrees } from 'pdf-lib';
import { link, linkTargets, pageObjects } from '../links.testkit';
import { buildPdfs, inspectPdf } from './build';
import type { Step, Turn } from './plan';

/** Page n is n*10 points wide, so the order of an output can be read off its widths. */
async function fixture(pages: number, edit?: (doc: PDFDocument) => void): Promise<Uint8Array> {
  const doc = await PDFDocument.create();
  for (let n = 1; n <= pages; n++) doc.addPage([n * 10, 100]);
  edit?.(doc);
  return doc.save();
}

const load = (bytes: Uint8Array) => PDFDocument.load(bytes);
const widths = async (bytes: Uint8Array) => (await load(bytes)).getPages().map((p) => Math.round(p.getWidth()));
const turns = async (bytes: Uint8Array) => (await load(bytes)).getPages().map((p) => p.getRotation().angle);
const p = (page: number, doc = 0, turn?: Turn): Step =>
  turn === undefined ? { doc, page } : { doc, page, turn };

describe('buildPdfs', () => {
  it('writes the pages of the plan, in the order of the plan', async () => {
    const [out] = await buildPdfs([await fixture(5)], [[p(4), p(1), p(3)]]);
    expect(await widths(out!)).toEqual([40, 10, 30]);
  });

  it('turns a page by adding to the turn it already had', async () => {
    const src = await fixture(2, (doc) => doc.getPage(1).setRotation(degrees(90)));
    const [out] = await buildPdfs([src], [[p(1, 0, 90), p(2, 0, 270)]]);
    expect(await turns(out!)).toEqual([90, 0]);
  });

  it('turns two copies of one page independently', async () => {
    const [out] = await buildPdfs([await fixture(2)], [[p(1, 0, 90), p(1), p(1, 0, 180)]]);
    expect(await widths(out!)).toEqual([10, 10, 10]);
    expect(await turns(out!)).toEqual([90, 0, 180]);
  });

  it('shares one copy of the content between duplicates rather than storing it again', async () => {
    const big = await PDFDocument.create();
    big.addPage([100, 100]).drawText('x'.repeat(5000), { size: 2 });
    const src = await big.save();
    const [once] = await buildPdfs([src], [[p(1)]]);
    const [thrice] = await buildPdfs([src], [[p(1), p(1), p(1)]]);
    expect(thrice!.byteLength).toBeLessThan(once!.byteLength * 1.2);
  });

  it('adds a blank page the size of the page it backs, as that page shows', async () => {
    const src = await fixture(3, (doc) => doc.getPage(2).setRotation(degrees(90)));
    const [out] = await buildPdfs([src], [[p(2), { blankLike: { doc: 0, page: 3 } }]]);
    const pages = (await load(out!)).getPages();
    expect(pages).toHaveLength(2);
    // Page 3 is 30 x 100 turned a quarter, so it shows as 100 wide and 30 tall.
    expect([pages[1]!.getWidth(), pages[1]!.getHeight()]).toEqual([100, 30]);
  });

  it('takes pages from two files', async () => {
    const a = await fixture(2);
    const b = await fixture(2, (doc) => doc.getPages().forEach((pg) => pg.setWidth(pg.getWidth() + 1)));
    const [out] = await buildPdfs([a, b], [[p(1, 0), p(2, 1), p(2, 0), p(1, 1)]]);
    expect(await widths(out!)).toEqual([10, 21, 20, 11]);
  });

  it('writes several documents from one reading of the source', async () => {
    const outs = await buildPdfs([await fixture(4)], [[p(1), p(3)], [p(2), p(4)]]);
    expect(await Promise.all(outs.map(widths))).toEqual([[10, 30], [20, 40]]);
  });

  it('refuses a plan with no pages rather than writing an empty PDF', async () => {
    await expect(buildPdfs([await fixture(2)], [[]])).rejects.toThrow();
  });

  it('keeps the title and author, since it is still the same document', async () => {
    const src = await fixture(2, (doc) => {
      doc.setTitle('Annual Report');
      doc.setAuthor('Ada Example');
    });
    const [out] = await buildPdfs([src], [[p(2)]]);
    const doc = await load(out!);
    expect(doc.getTitle()).toBe('Annual Report');
    expect(doc.getAuthor()).toBe('Ada Example');
  });
});

describe('buildPdfs and links between pages', () => {
  it('points a link at the new copy of the page it went to', async () => {
    const src = await fixture(4, (doc) => link(doc, 1, 4));
    const [out] = await buildPdfs([src], [[p(4), p(1)]]);
    expect(await linkTargets(out!, 2)).toEqual([1]);
  });

  it('drops a link to a page that was removed, instead of dragging that page along', async () => {
    // pdf-lib copies whatever an annotation refers to. Left alone, a contents
    // page that links to all fifty pages brings all fifty into a one-page
    // extract, outside the page list where no viewer shows them.
    const src = await fixture(50, (doc) => {
      for (let n = 2; n <= 50; n++) link(doc, 1, n);
    });
    const [out] = await buildPdfs([src], [[p(1), p(7)]]);
    expect(await pageObjects(out!)).toBe(2);
    expect(await linkTargets(out!, 1)).toEqual([2]);
  });

  it('keeps a link to a web address as it was', async () => {
    const src = await fixture(2, (doc) => {
      const annot = doc.context.register(
        doc.context.obj({
          Type: 'Annot',
          Subtype: 'Link',
          Rect: [0, 0, 10, 10],
          A: { S: 'URI', URI: PDFString.of('https://example.com') },
        }),
      );
      doc.getPage(1).node.set(PDFName.of('Annots'), doc.context.obj([annot]));
    });
    const [out] = await buildPdfs([src], [[p(2)]]);
    expect(await linkTargets(out!, 1)).toEqual(['away']);
  });

  it('relinks within each file of two', async () => {
    const a = await fixture(2, (doc) => link(doc, 1, 2));
    const b = await fixture(2, (doc) => link(doc, 2, 1));
    const [out] = await buildPdfs([a, b], [[p(1, 0), p(1, 1), p(2, 0), p(2, 1)]]);
    expect(await linkTargets(out!, 1)).toEqual([3]);
    expect(await linkTargets(out!, 4)).toEqual([2]);
  });
});

describe('inspectPdf', () => {
  it('counts the pages', async () => {
    expect(await inspectPdf(await fixture(3))).toEqual({
      ok: true,
      pageCount: 3,
      hasFormFields: false,
      hasOutline: false,
    });
  });

  it('notices bookmarks, which a page copy cannot carry', async () => {
    const src = await fixture(2, (doc) => {
      const outlines = doc.context.nextRef();
      const item = doc.context.register(
        doc.context.obj({ Title: PDFString.of('Intro'), Parent: outlines, Dest: [doc.getPage(0).ref, 'Fit'] }),
      );
      doc.context.assign(outlines, doc.context.obj({ Type: 'Outlines', First: item, Last: item, Count: 1 }));
      doc.catalog.set(PDFName.of('Outlines'), outlines);
    });
    expect(await inspectPdf(src)).toMatchObject({ ok: true, hasOutline: true });
  });

  it('notices form fields', async () => {
    const src = await fixture(1, (doc) => doc.getForm().createTextField('name').addToPage(doc.getPage(0)));
    expect(await inspectPdf(src)).toMatchObject({ ok: true, hasFormFields: true });
  });

  it('names a password-protected file, so the page can point to the password tool', async () => {
    const doc = await PDFDocument.create();
    doc.addPage([200, 200]);
    doc.context.trailerInfo.Encrypt = doc.context.obj({
      Filter: 'Standard',
      V: 1,
      R: 2,
      O: PDFHexString.of('00'.repeat(32)),
      U: PDFHexString.of('00'.repeat(32)),
      P: -1,
    });
    expect(await inspectPdf(await doc.save())).toEqual({ ok: false, reason: 'encrypted' });
  });

  it('names a file that is not a PDF', async () => {
    expect(await inspectPdf(new TextEncoder().encode('not a pdf'))).toEqual({ ok: false, reason: 'unreadable' });
  });
});
