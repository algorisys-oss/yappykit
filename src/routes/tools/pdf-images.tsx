import { For, Show } from 'solid-js';
import PdfInspectTool, { downloadBytes } from '../../components/PdfInspectTool';
import { Preview } from '../previews/pdf-images';
import { runOnce, workerOrNull } from '@core/workers/once';
import { buildZip, type ZipItem } from '@core/archive/zip-build';
import { formatBytes } from '@core/pdf/inspect/format';
import type { PdfImages } from '@core/pdf/images/extract';
import type { ExtractRequest } from '@core/pdf/images/extract.worker';
import type { Raster } from '@core/image/pixels/raster';
import copy from '../../catalogue/pdf-images/copy';

/**
 * Extract PDF Images (English only; see src/catalogue). The pictures stored
 * inside a PDF, as files: JPEG and JPEG 2000 exactly as stored, everything
 * else decoded and written as lossless PNG (core/pdf/images/extract). The PDF
 * is read and the PNGs are written in a worker; the ZIP in the ZIP creator's.
 */

interface Found extends PdfImages {
  zip: Blob | null;
  zipName: string;
}

const plural = (n: number, one: string, many = `${one}s`) => `${n.toLocaleString('en')} ${n === 1 ? one : many}`;
const BUTTON = 'inline-flex min-h-11 cursor-pointer items-center rounded bg-accent px-4 text-sm font-medium text-accent-fg';
const SMALL = 'inline-flex min-h-9 cursor-pointer items-center rounded border border-border bg-transparent px-3 text-xs font-medium text-fg hover:border-accent';

const MIME: Record<string, string> = { JPEG: 'image/jpeg', 'JPEG 2000': 'image/jp2', PNG: 'image/png' };

/** Without workers: the same extraction here, with a page canvas writing the PNGs. */
async function onPage(r: ExtractRequest): Promise<PdfImages> {
  const { extractImages } = await import('@core/pdf/images/extract');
  return extractImages(r.bytes, r.name, async (raster: Raster) => {
    const canvas = document.createElement('canvas');
    canvas.width = raster.width;
    canvas.height = raster.height;
    canvas.getContext('2d')?.putImageData(new ImageData(raster.data as Uint8ClampedArray<ArrayBuffer>, raster.width, raster.height), 0, 0);
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'));
    canvas.width = 0;
    if (!blob) throw new Error('The picture could not be encoded.');
    return new Uint8Array(await blob.arrayBuffer());
  });
}

async function extract(file: File, signal: AbortSignal): Promise<Found> {
  const bytes = new Uint8Array(await file.arrayBuffer());
  const make =
    typeof OffscreenCanvas === 'undefined'
      ? null
      : workerOrNull(() => new Worker(new URL('../../core/pdf/images/extract.worker.ts', import.meta.url), { type: 'module' }));
  const found = await runOnce<ExtractRequest, PdfImages>(make, { bytes, name: file.name }, { transfer: [bytes.buffer], signal, fallback: onPage });
  const zipName = `${file.name.replace(/\.pdf$/i, '') || 'document'}-images.zip`;
  let zip: Blob | null = null;
  if (found.images.length > 1) {
    const items: ZipItem[] = found.images.map((i) => ({ path: i.name, file: new Blob([i.bytes as BlobPart], { type: MIME[i.format] }) }));
    const zipWorker = workerOrNull(() => new Worker(new URL('../../core/archive/zip-build.worker.ts', import.meta.url), { type: 'module' }));
    const out = await runOnce<ZipItem[], Uint8Array>(zipWorker, items, { fallback: buildZip, signal });
    zip = new Blob([out as BlobPart], { type: 'application/zip' });
  }
  return { ...found, zip, zipName };
}

export default function Tool() {
  return (
    <PdfInspectTool<Found>
      tool="pdf-images"
      copy={copy}
      preview={Preview}
      run={extract}
      busyText="Reading the pictures in the PDF…"
      failedText="The pictures in this PDF could not be read. The file may be damaged."
    >
      {(r) => (
        <div class="space-y-4">
          <p class="text-lg font-semibold text-fg" role="status">
            {r.images.length === 0
              ? `No pictures could be saved from this PDF's ${plural(r.pages, 'page')}.`
              : `${plural(r.images.length, 'image')} found in ${plural(r.pages, 'page')}`}
          </p>
          <Show when={r.images.length === 0 && r.skipped.length === 0}>
            <p class="rounded border border-border bg-surface p-3 text-sm text-fg">
              This PDF holds no pictures. Text, lines and shapes drawn by the PDF are not pictures; to save a whole page as an
              image, use PDF to Images.
            </p>
          </Show>
          <Show when={r.images.length > 0}>
            <p class="m-0 text-sm text-muted">
              {plural(r.images.filter((i) => i.stored).length, 'file')} exactly as stored (JPEG), {plural(r.images.filter((i) => !i.stored).length, 'file')} decoded
              to lossless PNG.
            </p>
          </Show>
          <Show when={r.zip}>
            {(z) => (
              <button type="button" class={BUTTON} onClick={() => downloadBytes(z(), r.zipName, 'application/zip')}>
                Download all (.zip)
              </button>
            )}
          </Show>
          <Show when={r.zip}>{(z) => <p class="m-0 text-xs text-muted">{formatBytes(z().size)} as one ZIP.</p>}</Show>
          <ul class="m-0 list-none space-y-2 p-0">
            <For each={r.images}>
              {(i) => (
                <li class="rounded border border-border p-3">
                  <p class="m-0 font-medium text-fg [overflow-wrap:anywhere]">{i.name}</p>
                  <p class="mt-1 text-xs text-muted">
                    Page {i.page} · {i.width} × {i.height} · {i.format}, {i.stored ? 'as stored' : 'decoded'} · {formatBytes(i.bytes.length)}
                  </p>
                  <Show when={i.note}>
                    <p class="mt-1 text-xs text-muted">{i.note}</p>
                  </Show>
                  <button
                    type="button"
                    class={`${SMALL} mt-2`}
                    aria-label={`Download ${i.name}`}
                    onClick={() => downloadBytes(i.bytes, i.name, MIME[i.format])}
                  >
                    Download
                  </button>
                </li>
              )}
            </For>
          </ul>
          <Show when={r.skipped.length > 0}>
            <section class="rounded border border-warning bg-warning-soft p-3 text-sm text-fg">
              <h2 class="m-0 mb-2 text-sm font-semibold">{plural(r.skipped.length, 'picture')} could not be saved</h2>
              <ul class="m-0 space-y-1 ps-5">
                <For each={r.skipped}>
                  {(s) => (
                    <li>
                      Page {s.page}, {s.width} × {s.height}: {s.reason}.
                    </li>
                  )}
                </For>
              </ul>
            </section>
          </Show>
        </div>
      )}
    </PdfInspectTool>
  );
}
