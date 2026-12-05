import { createMemo, createSignal, For, onCleanup, Show } from 'solid-js';
import { Button } from '../../lib/zen';
import ToolHero from '../../components/ToolHero';
import { CheckField, ColorField, NumberField } from '../../components/DesignControls';
import { ErrorNote, ImagePicker, Pills, PlanNote, kb } from '../../components/ImageGeometryShell';
import { Preview } from '../previews/contact-sheet';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { decodeImage } from '@core/image/canvas-codec';
import { runOnce, workerOrNull } from '@core/workers/once';
import { buildZip, type ZipItem } from '@core/archive/zip-build';
import { checkSource, MAX_OUTPUT_SIDE } from '@core/image/geometry/plan';
import { containIn, sheetPages, type SheetItem, type SheetPage } from '@core/image/batch/contact';
import { renderSheets, type SheetRequest, type SheetResult, type SheetSurface } from '@core/image/batch/contact-render';
import { A4_SHEET } from '@core/image/batch/sheet-pdf';
import { parseHex } from '@core/image/keyout/remove';
import copy from '../../catalogue/contact-sheet/copy';

/**
 * Contact Sheet (English only; see src/catalogue).
 *
 * The visitor picks what the sheet is for (a picture to look at or share, or
 * pages to print) and how many across; the cell size, label size and page
 * breaks follow. Each picture is decoded in turn and shrunk at once to its
 * cell, so only small thumbnails are ever held; the sheets are painted and
 * encoded in a worker.
 */

type Purpose = 'png' | 'jpeg' | 'pdf';
type Shape = 'square' | 'landscape' | 'portrait';

const PURPOSES: ReadonlyArray<{ value: Purpose; label: string }> = [
  { value: 'png', label: 'One picture (PNG)' },
  { value: 'jpeg', label: 'One smaller picture (JPEG)' },
  { value: 'pdf', label: 'Print on A4 (PDF)' },
];
const SHAPES: ReadonlyArray<{ value: Shape; label: string }> = [
  { value: 'square', label: 'Square' },
  { value: 'landscape', label: 'Landscape 4:3' },
  { value: 'portrait', label: 'Portrait 3:4' },
];
const RATIO: Record<Shape, number> = { square: 1, landscape: 4 / 3, portrait: 3 / 4 };
/** Wide enough to read a file name under each of 8 pictures, small enough to share. */
const SCREEN_WIDTH = 2400;
const MAX_FILES = 200;

interface Picked {
  file: File;
  name: string;
  width: number;
  height: number;
}

interface Sheet {
  name: string;
  url: string;
  blob: Blob;
  width: number;
  height: number;
}

const plural = (n: number, one: string, many = `${one}s`) => `${n.toLocaleString('en')} ${n === 1 ? one : many}`;
const LINK = 'inline-flex min-h-11 items-center rounded bg-accent px-4 py-2 text-sm font-medium text-accent-fg no-underline';

/** Dark text on a light ground, light text on a dark one. */
function inkFor(background: string): string {
  const c = parseHex(background) ?? [255, 255, 255];
  return 0.299 * c[0] + 0.587 * c[1] + 0.114 * c[2] > 140 ? '#222222' : '#eeeeee';
}

function pageSurface(w: number, h: number): SheetSurface<CanvasImageSource> {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('This browser could not make a drawing surface that large.');
  return {
    ctx: ctx as never,
    toBlob: (type, quality) =>
      new Promise((resolve, reject) =>
        canvas.toBlob((b) => {
          canvas.width = 0;
          canvas.height = 0;
          if (b) resolve(b);
          else reject(new Error('The sheet could not be encoded.'));
        }, type, quality),
      ),
  };
}

export default function ContactSheet() {
  useSeo('contact-sheet', copy);
  const [picked, setPicked] = createSignal<Picked[]>([]);
  const [readError, setReadError] = createSignal('');
  const [purpose, setPurpose] = createSignal<Purpose>('png');
  const [columns, setColumns] = createSignal(4);
  const [shape, setShape] = createSignal<Shape>('square');
  const [labels, setLabels] = createSignal(true);
  const [sortByName, setSortByName] = createSignal(false);
  const [gap, setGap] = createSignal(16);
  const [background, setBackground] = createSignal('#ffffff');
  const [sheets, setSheets] = createSignal<Sheet[]>([]);
  const [download, setDownload] = createSignal<{ url: string; name: string; bytes: number } | null>(null);
  const [progress, setProgress] = createSignal<string | null>(null);
  const [error, setError] = createSignal('');
  let current: AbortController | null = null;

  const clear = () => {
    current?.abort();
    current = null;
    for (const s of sheets()) URL.revokeObjectURL(s.url);
    const d = download();
    if (d && !sheets().some((s) => s.url === d.url)) URL.revokeObjectURL(d.url);
    setSheets([]);
    setDownload(null);
    setError('');
    setProgress(null);
  };
  onCleanup(clear);
  const set = <T,>(f: (v: T) => void) => (v: T) => {
    clear();
    f(v);
  };

  async function add(files: File[]) {
    clear();
    const fresh: Picked[] = [];
    const problems: string[] = [];
    for (const file of files) {
      try {
        const image = await decodeImage(file);
        const { width, height } = image;
        image.close();
        const tooBig = checkSource(width, height);
        if (tooBig) problems.push(`${file.name}: ${tooBig}`);
        else fresh.push({ file, name: file.name || 'image', width, height });
      } catch {
        problems.push(`${file.name || 'A file'} could not be read as a picture.`);
      }
    }
    const all = [...picked(), ...fresh];
    if (all.length > MAX_FILES) problems.push(`Only the first ${MAX_FILES} pictures were kept.`);
    setPicked(all.slice(0, MAX_FILES));
    setReadError(problems.join(' '));
  }

  const ordered = createMemo(() => {
    const list = [...picked()];
    return sortByName() ? list.sort((a, b) => a.name.localeCompare(b.name, 'en', { numeric: true })) : list;
  });

  const layout = createMemo((): { pages: SheetPage[] } | { error: string } => {
    const n = ordered().length;
    if (!n) return { pages: [] };
    const cols = Math.min(20, Math.max(1, Math.round(columns() || 1)));
    const g = Math.min(200, Math.max(0, Math.round(gap() || 0)));
    const options = { columns: cols, gap: g, ratio: RATIO[shape()], labels: labels() };
    try {
      if (purpose() === 'pdf') return { pages: sheetPages(n, { ...options, width: A4_SHEET.width }, A4_SHEET.height) };
      const one = sheetPages(n, { ...options, width: SCREEN_WIDTH }, null);
      // A very long folder would be taller than a browser can draw, so it becomes several sheets.
      return one[0]!.height <= MAX_OUTPUT_SIDE ? { pages: one } : { pages: sheetPages(n, { ...options, width: SCREEN_WIDTH }, MAX_OUTPUT_SIDE) };
    } catch (err) {
      return { error: err instanceof Error ? err.message : 'These settings do not make a sheet.' };
    }
  });
  const pages = () => {
    const l = layout();
    return 'pages' in l ? l.pages : [];
  };

  async function run() {
    clear();
    const list = ordered();
    const plan = pages();
    if (!plan.length) return;
    const mine = new AbortController();
    current = mine;
    const items: SheetItem<ImageBitmap>[] = [];
    try {
      for (let i = 0; i < list.length; i++) {
        if (mine.signal.aborted) return;
        setProgress(`Reading picture ${i + 1} of ${list.length}…`);
        const p = list[i]!;
        const page = plan.find((pg) => i >= pg.first && i < pg.first + pg.count)!;
        const fit = containIn(p, page.cells[i - page.first]!);
        const image = await decodeImage(p.file);
        try {
          // Shrunk to its cell now, so the sheet only ever holds thumbnails.
          const thumb = await createImageBitmap(image.bitmap, { resizeWidth: fit.w, resizeHeight: fit.h, resizeQuality: 'high' });
          items.push({ image: thumb, width: fit.w, height: fit.h, name: p.name });
        } finally {
          image.close();
        }
      }
      setProgress(`Drawing ${plural(plan.length, 'sheet')}…`);
      const type = purpose() === 'png' ? 'image/png' : 'image/jpeg';
      const request: SheetRequest<ImageBitmap> = {
        pages: plan,
        items,
        type,
        quality: type === 'image/jpeg' ? 0.9 : undefined,
        background: background(),
        ink: inkFor(background()),
      };
      const make =
        typeof OffscreenCanvas === 'undefined'
          ? null
          : workerOrNull(() => new Worker(new URL('../../core/image/batch/contact.worker.ts', import.meta.url), { type: 'module' }));
      const result = make
        ? await runOnce<SheetRequest<ImageBitmap>, SheetResult>(make, request, { transfer: items.map((i) => i.image), signal: mine.signal })
        : await renderSheets(request as SheetRequest<CanvasImageSource>, pageSurface);
      if (mine.signal.aborted) return;
      const ext = type === 'image/png' ? 'png' : 'jpg';
      const made = result.blobs.map((blob, i) => ({
        blob,
        url: URL.createObjectURL(blob),
        name: result.blobs.length === 1 ? `contact-sheet.${ext}` : `contact-sheet-${i + 1}.${ext}`,
        width: plan[i]!.width,
        height: plan[i]!.height,
      }));
      setSheets(made);

      if (purpose() === 'pdf') {
        setProgress('Writing the PDF…');
        const { sheetPdf } = await import('@core/image/batch/sheet-pdf');
        const jpegs = await Promise.all(made.map(async (s) => new Uint8Array(await s.blob.arrayBuffer())));
        const pdf = new Blob([(await sheetPdf(jpegs)) as BlobPart], { type: 'application/pdf' });
        if (mine.signal.aborted) return;
        setDownload({ url: URL.createObjectURL(pdf), name: 'contact-sheet.pdf', bytes: pdf.size });
      } else if (made.length > 1) {
        setProgress('Writing the ZIP…');
        const zipWorker = workerOrNull(() => new Worker(new URL('../../core/archive/zip-build.worker.ts', import.meta.url), { type: 'module' }));
        const bytes = await runOnce<ZipItem[], Uint8Array>(zipWorker, made.map((s) => ({ path: s.name, file: s.blob })), { fallback: buildZip, signal: mine.signal });
        if (mine.signal.aborted) return;
        const zip = new Blob([bytes as BlobPart], { type: 'application/zip' });
        setDownload({ url: URL.createObjectURL(zip), name: 'contact-sheets.zip', bytes: zip.size });
      } else {
        setDownload({ url: made[0]!.url, name: made[0]!.name, bytes: made[0]!.blob.size });
      }
    } catch (err) {
      for (const i of items) i.image.close();
      if (!mine.signal.aborted) setError(err instanceof Error && err.message !== 'Cancelled' ? err.message : 'The contact sheet could not be made.');
    } finally {
      if (current === mine) setProgress(null);
    }
  }

  const planText = () => {
    const p = pages();
    if (!p.length) return '';
    const what = purpose() === 'pdf' ? `${plural(p.length, 'A4 page')} at 300 dpi` : p.length === 1 ? 'one picture' : `${p.length} pictures, because one would be taller than a browser can draw`;
    return `${plural(ordered().length, 'picture')} on ${what}, ${p[0]!.width} × ${p[0]!.height} pixels${p.length > 1 ? ' each' : ''}. Each picture is fitted whole in its cell, never cropped or enlarged.`;
  };

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="contact-sheet" preview={Preview}>
        {copy.heroNote}
      </ToolHero>

      <div class="mt-8 space-y-6">
        <ImagePicker
          id="contact-sheet-files"
          multiple
          onFiles={(f) => void add(f)}
          hint={`Choose up to ${MAX_FILES} pictures. You can add more later. Nothing is uploaded.`}
        />
        <Show when={readError()}>
          <ErrorNote>{readError()}</ErrorNote>
        </Show>

        <Show when={picked().length > 0}>
          <div class="flex flex-wrap items-center justify-between gap-2">
            <p class="m-0 text-sm font-medium">{plural(picked().length, 'picture')} chosen</p>
            <button
              type="button"
              class="cursor-pointer rounded border border-border bg-transparent px-2 py-1 text-xs text-fg"
              onClick={() => { clear(); setPicked([]); setReadError(''); }}
            >
              Remove all
            </button>
          </div>

          <Pills label="What is the sheet for?" options={PURPOSES} value={purpose()} onChange={set(setPurpose)} />
          <div class="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <NumberField id="contact-sheet-columns" label="Pictures across" min={1} step={1} value={columns()} onChange={set(setColumns)} />
            <NumberField id="contact-sheet-gap" label="Space between" unit="px" min={0} step={1} value={gap()} onChange={set(setGap)} />
          </div>
          <Pills label="Cell shape" options={SHAPES} value={shape()} onChange={set(setShape)} />
          <div class="flex flex-wrap gap-x-6">
            <CheckField id="contact-sheet-labels" label="File name under each picture" checked={labels()} onChange={set(setLabels)} />
            <CheckField id="contact-sheet-sort" label="Sort by file name" checked={sortByName()} onChange={set(setSortByName)} />
          </div>
          <ColorField id="contact-sheet-background" label="Background" value={background()} onChange={set(setBackground)} />

          <Show when={'error' in layout() ? (layout() as { error: string }).error : ''}>
            {(e) => <ErrorNote>{e()}</ErrorNote>}
          </Show>
          <Show when={pages().length > 0}>
            <PlanNote>{planText()}</PlanNote>
            <Button onClick={() => void run()} disabled={progress() !== null}>
              {progress() ?? 'Make the contact sheet'}
            </Button>
          </Show>
        </Show>

        <Show when={error()}>
          <ErrorNote>{error()}</ErrorNote>
        </Show>

        <Show when={download()}>
          {(d) => (
            <div class="space-y-3">
              <p class="rounded border border-success bg-success-soft p-3 text-sm text-fg" role="status">
                Contact sheet ready: {sheets().length === 1 ? `${sheets()[0]!.width} × ${sheets()[0]!.height} pixels` : plural(sheets().length, purpose() === 'pdf' ? 'page' : 'sheet')}, {kb(d().bytes)}.
              </p>
              <a href={d().url} download={d().name} class={LINK}>
                Download {d().name}
              </a>
              <For each={sheets().slice(0, 3)}>
                {(s) => <img src={s.url} alt={`Contact sheet ${s.name}`} class="block max-h-96 max-w-full rounded border border-border" />}
              </For>
              <Show when={sheets().length > 3}>
                <p class="m-0 text-xs text-muted">The first 3 of {sheets().length} are shown; the download holds them all.</p>
              </Show>
            </div>
          )}
        </Show>
      </div>
      <ToolContent route="contact-sheet" copy={copy} />
    </main>
  );
}
