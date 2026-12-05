import { describe, it, expect, afterEach, beforeEach, vi } from 'vitest';
import { render } from 'solid-js/web';
import { createSignal } from 'solid-js';
import { MemoryRouter, Route } from '@solidjs/router';
import { PDFDocument, PDFHexString, StandardFonts } from 'pdf-lib';
import { I18nProvider, loadMessages } from '../i18n/runtime';
import PdfStampTool, { Choice } from './PdfStampTool';
import type { ToolCopy } from '../catalogue/types';

// The page chrome needs the full app; the shell is what is under test.
vi.mock('../lib/seo', () => ({ useSeo: () => {} }));
vi.mock('../routes/tool-content', () => ({ default: () => null }));
vi.mock('./ToolHero', () => ({ default: (p: { title: string }) => <h1>{p.title}</h1> }));

const COPY = { heroTitle: 'Stamp test', heroNote: '' } as ToolCopy;

/** jsdom has no workers, so the shell runs the job on this thread, as it would in such a browser. */
let saved: { name: string; bytes: Uint8Array } | null = null;
let dispose: (() => void) | null = null;
beforeEach(() => {
  saved = null;
  let last: Uint8Array | null = null;
  const RealBlob = globalThis.Blob;
  vi.stubGlobal(
    'Blob',
    class extends RealBlob {
      constructor(parts: BlobPart[], o?: BlobPropertyBag) {
        super(parts, o);
        if (parts?.[0] instanceof Uint8Array) last = parts[0];
      }
    },
  );
  URL.createObjectURL = () => 'blob:test';
  URL.revokeObjectURL = () => {};
  vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function (this: HTMLAnchorElement) {
    saved = { name: this.download, bytes: last! };
  });
});
afterEach(() => {
  dispose?.();
  document.body.innerHTML = '';
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

async function pdf(pages: number, encrypted = false) {
  const doc = await PDFDocument.create();
  const font = await doc.embedFont(StandardFonts.Helvetica);
  for (let i = 0; i < pages; i++) doc.addPage([595.28, 841.89]).drawText(`Page ${i + 1}`, { x: 72, y: 760, size: 20, font });
  if (encrypted) {
    doc.context.trailerInfo.Encrypt = doc.context.obj({ Filter: 'Standard', V: 1, R: 2, O: PDFHexString.of('00'), U: PDFHexString.of('00'), P: -1 });
  }
  return doc.save();
}

async function mount() {
  const messages = await loadMessages('en');
  const [prefix, setPrefix] = createSignal('Page');
  const Page = () => (
    <PdfStampTool
      tool="pdf-to-text"
      copy={COPY}
      preview={() => null}
      suffix="stamped"
      texts={() => [prefix()]}
      controls={() => (
        <Choice
          legend="Prefix"
          options={[
            { value: 'Page', label: 'Page' },
            { value: 'Стр', label: 'Cyrillic' },
            { value: '', label: 'Nothing' },
          ]}
          value={prefix()}
          onChange={setPrefix}
        />
      )}
      job={() => (prefix() ? { kind: 'add-date', text: `${prefix()} 1`, position: 'top-left', firstOnly: false } : 'Pick a prefix.')}
      summary={(doc) => `${doc.name} has ${doc.pageCount} pages titled "${doc.title}".`}
    />
  );
  const root = document.createElement('div');
  document.body.append(root);
  dispose = render(
    () => (
      <MemoryRouter root={(p) => <I18nProvider locale="en" messages={messages}>{p.children}</I18nProvider>}>
        <Route path="*" component={Page} />
      </MemoryRouter>
    ),
    root,
  );
  await new Promise((r) => setTimeout(r, 20));
  return root;
}

async function open(root: HTMLElement, bytes: Uint8Array, name = 'report.pdf') {
  const input = root.querySelector<HTMLInputElement>('#stamp-file')!;
  const file = new File([bytes as BlobPart], name, { type: 'application/pdf' });
  // jsdom's own ArrayBuffer is from another realm, which pdf-lib does not accept.
  Object.defineProperty(file, 'arrayBuffer', { value: async () => bytes.slice().buffer });
  Object.defineProperty(input, 'files', { value: [file], configurable: true });
  input.dispatchEvent(new Event('change', { bubbles: true }));
}

const text = (root: HTMLElement) => root.textContent!.replace(/\s+/g, ' ');
const button = (root: HTMLElement, name: string) => [...root.querySelectorAll('button')].find((b) => b.textContent!.trim() === name)!;

describe('PdfStampTool', () => {
  it('reads the file, shows its summary, and saves the result under the suffixed name', async () => {
    const root = await mount();
    await open(root, await pdf(3));
    await vi.waitFor(() => expect(text(root)).toContain('report.pdf, 3 pages'));
    expect(text(root)).toContain('report.pdf has 3 pages titled "".');

    button(root, 'Download PDF').click();
    await vi.waitFor(() => expect(text(root)).toContain('Saved report-stamped.pdf: 3 pages'));
    expect(saved!.name).toBe('report-stamped.pdf');
    expect((await PDFDocument.load(saved!.bytes)).getPageCount()).toBe(3);
  });

  it('names the characters the PDF font cannot print', async () => {
    const root = await mount();
    await open(root, await pdf(1));
    await vi.waitFor(() => expect(text(root)).toContain('1 page'));
    button(root, 'Cyrillic').click();
    expect(text(root)).toContain('would show ? in their place: С т р');
  });

  it('shows what is wrong with the controls and will not save', async () => {
    const root = await mount();
    await open(root, await pdf(1));
    await vi.waitFor(() => expect(text(root)).toContain('1 page'));
    button(root, 'Nothing').click();
    expect(root.querySelector('[role=alert]')?.textContent).toBe('Pick a prefix.');
    expect(button(root, 'Download PDF').disabled).toBe(true);
  });

  it('points a locked PDF to the password tool', async () => {
    const root = await mount();
    await open(root, await pdf(1, true));
    await vi.waitFor(() => expect(text(root)).toContain('This PDF is locked with a password'));
    const link = [...root.querySelectorAll('a')].find((a) => a.textContent === 'Open the password tool');
    expect(link?.getAttribute('href')).toBe('/password-protect-pdf');
  });

  it('says plainly when the file is not a PDF', async () => {
    const root = await mount();
    await open(root, new TextEncoder().encode('not a pdf'), 'notes.pdf');
    await vi.waitFor(() => expect(text(root)).toContain('could not be read as a PDF'));
  });
});
