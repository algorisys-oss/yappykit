import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { zip, type ZipEntry } from '../archive/zip';
import { readDocx, DocxError, type DocxContent } from './read';
import type { PdfBlock } from '../markdown/pdf';

const FIXTURE = new Uint8Array(readFileSync('tests/e2e/fixtures/sample.docx'));
const PNG = new Uint8Array(readFileSync('tests/e2e/fixtures/sample-64x48.png'));
const GIF = new Uint8Array(readFileSync('tests/e2e/fixtures/sample-3f.gif'));

const NS =
  'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:wp="x" xmlns:a="x" xmlns:mc="x" xmlns:wps="x" xmlns:v="x"';
const enc = (s: string) => new TextEncoder().encode(s);

/** A .docx package around a body, with optional parts beside it. */
function docx(body: string, parts: Record<string, string | Uint8Array> = {}): Uint8Array {
  const entries: ZipEntry[] = [{ name: 'word/document.xml', bytes: enc(`<?xml version="1.0"?><w:document ${NS}><w:body>${body}</w:body></w:document>`) }];
  for (const [name, value] of Object.entries(parts)) entries.push({ name, bytes: typeof value === 'string' ? enc(value) : value });
  return zip(entries);
}
const rels = (...items: string[]) => `<Relationships xmlns="x">${items.join('')}</Relationships>`;
const p = (inner: string, ppr = '') => `<w:p>${ppr ? `<w:pPr>${ppr}</w:pPr>` : ''}${inner}</w:p>`;
const r = (text: string, rpr = '') => `<w:r>${rpr ? `<w:rPr>${rpr}</w:rPr>` : ''}<w:t xml:space="preserve">${text}</w:t></w:r>`;

/** The plain text of a block tree, one line per block, for order checks. */
function outline(blocks: PdfBlock[], depth = 0): string[] {
  const pad = '  '.repeat(depth);
  const text = (spans: { text: string }[]) => spans.map((s) => s.text).join('');
  const out: string[] = [];
  for (const b of blocks) {
    if (b.kind === 'heading') out.push(`${pad}h${b.level} ${text(b.spans)}`);
    else if (b.kind === 'paragraph') out.push(`${pad}p ${text(b.spans)}`);
    else if (b.kind === 'list') {
      b.items.forEach((item, i) => {
        out.push(`${pad}${b.ordered ? `${b.start + i}.` : '-'}`);
        out.push(...outline(item, depth + 1));
      });
    } else if (b.kind === 'table') {
      out.push(`${pad}table ${[b.header, ...b.rows].map((row) => row.map(text).join('|')).join(' / ')}`);
    } else if (b.kind === 'image') out.push(`${pad}image ${b.format} ${b.width}x${b.height}`);
    else out.push(`${pad}${b.kind}`);
  }
  return out;
}

const read = (bytes: Uint8Array): Promise<DocxContent> => readDocx(bytes);

describe('readDocx on the sample fixture', () => {
  it('maps every part of the document in order', async () => {
    const out = await read(FIXTURE);
    expect(outline(out.blocks)).toEqual([
      'h1 Quarterly Garden Report',
      'h1 Summary',
      'p The harvest was bigger than planned and earlier than usual. See the plot map for details.',
      'p Bulleted list:',
      '-',
      '  p Tomatoes',
      '-',
      '  p Beans',
      'p Numbered list:',
      '1.',
      '  p Water the beds',
      '  1.',
      '    p Check the drip line',
      '2.',
      '  p Pick the ripe ones',
      'table Crop|Kilos / Apples|30 / Pears|12',
      'image png 48x36',
      'p End of report.',
    ]);
    expect(out.skippedPictures).toBe(0);
    expect(out.notes).toEqual([]);
    expect(out.title).toBe('Quarterly Garden Report');
  });

  it('keeps bold, italic and the hyperlink target on their runs', async () => {
    const out = await read(FIXTURE);
    const para = out.blocks[2] as Extract<PdfBlock, { kind: 'paragraph' }>;
    expect(para.spans.find((s) => s.text === 'bigger than planned')).toMatchObject({ bold: true });
    expect(para.spans.find((s) => s.text === 'earlier than usual')).toMatchObject({ italic: true });
    expect(para.spans.find((s) => s.text === 'the plot map')).toMatchObject({ href: 'https://example.com/plot-map' });
  });

  it('marks the numbered list ordered and the bulleted one not', async () => {
    const lists = (await read(FIXTURE)).blocks.filter((b) => b.kind === 'list') as Extract<PdfBlock, { kind: 'list' }>[];
    expect(lists.map((l) => l.ordered)).toEqual([false, true]);
  });

  it('carries the picture bytes from word/media', async () => {
    const img = (await read(FIXTURE)).blocks.find((b) => b.kind === 'image') as Extract<PdfBlock, { kind: 'image' }>;
    expect(img.bytes).toEqual(PNG);
  });
});

describe('readDocx refuses what it cannot read', () => {
  it('names a file that is not a ZIP at all', async () => {
    await expect(read(enc('just some text, not a document at all'))).rejects.toThrow(/not a Word \.docx file/);
  });

  it('names a ZIP with no Word document inside', async () => {
    await expect(read(zip([{ name: 'a.txt', bytes: enc('x') }]))).rejects.toThrow(/not a Word \.docx file/);
  });

  it('names a password-protected file or an old .doc, which share one signature', async () => {
    const ole = new Uint8Array(1024);
    ole.set([0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1]);
    const err = await read(ole).catch((e: unknown) => e);
    expect(err).toBeInstanceOf(DocxError);
    expect((err as Error).message).toMatch(/password-protected, or an old \.doc/);
    expect((err as Error).message).toMatch(/save it as \.docx/i);
  });

  it('says so when document.xml is not well-formed XML', async () => {
    const bad = zip([{ name: 'word/document.xml', bytes: enc('<w:document><w:body></w:document>') }]);
    await expect(read(bad)).rejects.toThrow(DocxError);
  });
});

describe('readDocx text', () => {
  it('turns tabs and line breaks into spaces and keeps runs joined', async () => {
    const out = await read(docx(p(`<w:r><w:t>One</w:t><w:tab/><w:t>two</w:t><w:br/><w:t>three</w:t></w:r>${r('four')}`)));
    expect(outline(out.blocks)).toEqual(['p One two threefour']);
  });

  it('skips deleted text and keeps inserted text', async () => {
    const body = p(`${r('Keep ')}<w:del w:id="1"><w:r><w:delText>gone </w:delText></w:r></w:del><w:ins w:id="2">${r('added')}</w:ins>`);
    expect(outline((await read(docx(body))).blocks)).toEqual(['p Keep added']);
  });

  it('shows a field result, not its instruction', async () => {
    const body = p(
      `${r('Page ')}<w:r><w:fldChar w:fldCharType="begin"/></w:r><w:r><w:instrText> PAGE </w:instrText></w:r><w:r><w:fldChar w:fldCharType="separate"/></w:r>${r('7')}<w:r><w:fldChar w:fldCharType="end"/></w:r>` +
        `<w:fldSimple w:instr="DATE">${r(' today')}</w:fldSimple>`,
    );
    expect(outline((await read(docx(body))).blocks)).toEqual(['p Page 7 today']);
  });

  it('drops hidden text', async () => {
    expect(outline((await read(docx(p(r('Shown') + r(' hidden', '<w:vanish/>'))))).blocks)).toEqual(['p Shown']);
  });

  it('reads w:val="0" as bold switched off', async () => {
    const out = await read(docx(p(r('plain', '<w:b w:val="0"/>') + r('strong', '<w:b/>'))));
    const spans = (out.blocks[0] as Extract<PdfBlock, { kind: 'paragraph' }>).spans;
    expect(spans.map((s) => [s.text, !!s.bold])).toEqual([
      ['plain', false],
      ['strong', true],
    ]);
  });

  it('takes bold and italic from a character style and its parents', async () => {
    const styles = `<w:styles ${NS}><w:style w:type="character" w:styleId="Base"><w:name w:val="Base"/><w:rPr><w:i/></w:rPr></w:style><w:style w:type="character" w:styleId="Strong"><w:name w:val="Strong"/><w:basedOn w:val="Base"/><w:rPr><w:b/></w:rPr></w:style></w:styles>`;
    const out = await read(docx(p(r('x', '<w:rStyle w:val="Strong"/>')), { 'word/styles.xml': styles }));
    expect((out.blocks[0] as Extract<PdfBlock, { kind: 'paragraph' }>).spans[0]).toMatchObject({ bold: true, italic: true });
  });

  it('drops empty paragraphs, which Word uses for spacing', async () => {
    expect(outline((await read(docx(p('') + p(r('a')) + p(r('  '))))).blocks)).toEqual(['p a']);
  });

  it('does not read a text box twice from its fallback copy', async () => {
    const box = `<w:r><mc:AlternateContent><mc:Choice Requires="wps"><w:drawing><wps:txbx><w:txbxContent>${p(r('In box'))}</w:txbxContent></wps:txbx></w:drawing></mc:Choice><mc:Fallback><w:pict><v:textbox><w:txbxContent>${p(r('In box'))}</w:txbxContent></v:textbox></w:pict></mc:Fallback></mc:AlternateContent></w:r>`;
    const out = await read(docx(p(r('Body') + box)));
    expect(outline(out.blocks)).toEqual(['p Body']);
    expect(out.notes).toEqual(['Text boxes']);
  });

  it('keeps only web and mail links', async () => {
    const docRels = rels(
      '<Relationship Id="a" Target="https://example.com/" TargetMode="External"/>',
      '<Relationship Id="b" Target="javascript:alert(1)" TargetMode="External"/>',
    );
    const body = p(`<w:hyperlink r:id="a">${r('good')}</w:hyperlink><w:hyperlink r:id="b">${r(' bad')}</w:hyperlink><w:hyperlink w:anchor="x">${r(' inside')}</w:hyperlink>`);
    const spans = ((await read(docx(body, { 'word/_rels/document.xml.rels': docRels }))).blocks[0] as Extract<PdfBlock, { kind: 'paragraph' }>).spans;
    expect(spans.map((s) => [s.text, s.href])).toEqual([
      ['good', 'https://example.com/'],
      [' bad inside', undefined],
    ]);
  });
});

describe('readDocx structure', () => {
  it('takes a heading level from outlineLvl on the paragraph', async () => {
    expect(outline((await read(docx(p(r('Deep'), '<w:outlineLvl w:val="2"/>')))).blocks)).toEqual(['h3 Deep']);
  });

  it('takes a heading level from a style named "heading N" through basedOn', async () => {
    const styles = `<w:styles ${NS}><w:style w:type="paragraph" w:styleId="H2"><w:name w:val="heading 2"/></w:style><w:style w:type="paragraph" w:styleId="Mine"><w:name w:val="My heading"/><w:basedOn w:val="H2"/></w:style></w:styles>`;
    const out = await read(docx(p(r('A'), '<w:pStyle w:val="H2"/>') + p(r('B'), '<w:pStyle w:val="Mine"/>'), { 'word/styles.xml': styles }));
    expect(outline(out.blocks)).toEqual(['h2 A', 'h2 B']);
  });

  it('continues a numbered list after an interrupting paragraph, and honours a start value', async () => {
    const numbering = `<w:numbering ${NS}><w:abstractNum w:abstractNumId="0"><w:lvl w:ilvl="0"><w:start w:val="5"/><w:numFmt w:val="upperRoman"/></w:lvl></w:abstractNum><w:num w:numId="3"><w:abstractNumId w:val="0"/></w:num></w:numbering>`;
    const item = (t: string) => p(r(t), '<w:numPr><w:ilvl w:val="0"/><w:numId w:val="3"/></w:numPr>');
    const out = await read(docx(item('a') + item('b') + p(r('aside')) + item('c'), { 'word/numbering.xml': numbering }));
    expect(outline(out.blocks)).toEqual(['5.', '  p a', '6.', '  p b', 'p aside', '7.', '  p c']);
  });

  it('treats a list with no numbering part as bulleted', async () => {
    const out = await read(docx(p(r('x'), '<w:numPr><w:ilvl w:val="0"/><w:numId w:val="1"/></w:numPr>')));
    expect(outline(out.blocks)).toEqual(['-', '  p x']);
  });

  it('puts merged cell text in the first cell and leaves the rest empty', async () => {
    const tc = (t: string, pr = '') => `<w:tc>${pr ? `<w:tcPr>${pr}</w:tcPr>` : ''}${p(r(t))}</w:tc>`;
    const body = `<w:tbl><w:tr>${tc('Wide', '<w:gridSpan w:val="2"/>')}${tc('C')}</w:tr><w:tr>${tc('Tall', '<w:vMerge w:val="restart"/>')}${tc('b')}${tc('c')}</w:tr><w:tr><w:tc><w:tcPr><w:vMerge/></w:tcPr>${p('')}</w:tc>${tc('e')}</w:tr></w:tbl>`;
    expect(outline((await read(docx(body))).blocks)).toEqual(['table Wide||C / Tall|b|c / |e|']);
  });

  it('starts a new page at a page break inside a paragraph', async () => {
    const out = await read(docx(p(`${r('before')}<w:r><w:br w:type="page"/></w:r>${r('after')}`)));
    expect(outline(out.blocks)).toEqual(['p before', 'pagebreak', 'p after']);
  });

  it('counts pictures in formats it cannot draw, and missing ones', async () => {
    const pic = (id: string) =>
      `<w:r><w:drawing><wp:inline><wp:extent cx="127000" cy="127000"/><a:graphic><a:graphicData><a:blip r:embed="${id}"/></a:graphicData></a:graphic></wp:inline></w:drawing></w:r>`;
    const docRels = rels('<Relationship Id="g" Target="media/a.gif"/>', '<Relationship Id="p" Target="/word/media/b.png"/>', '<Relationship Id="m" Target="media/none.png"/>');
    const out = await read(
      docx(p(pic('g') + pic('p') + pic('m')), { 'word/_rels/document.xml.rels': docRels, 'word/media/a.gif': GIF, 'word/media/b.png': PNG }),
    );
    expect(outline(out.blocks)).toEqual(['image png 10x10']);
    expect(out.skippedPictures).toBe(2);
  });

  it('lists what the file had that the PDF will not carry', async () => {
    const body =
      p(r('a') + `<w:r><w:footnoteReference w:id="1"/></w:r><w:r><w:commentReference w:id="0"/></w:r>`) +
      '<w:sectPr><w:headerReference w:type="default" r:id="h"/></w:sectPr>';
    expect((await read(docx(body))).notes).toEqual(['Headers and footers', 'Footnotes', 'Comments']);
  });
});
