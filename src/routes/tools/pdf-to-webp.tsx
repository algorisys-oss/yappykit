import { createSignal, For, onCleanup, onMount, Show } from 'solid-js';
import { Button, SegmentedControl } from '../../lib/zen';
import ToolHero from '../../components/ToolHero';
import { PdfFileInput } from '../../components/PdfPage';
import { Preview } from '../previews/pdf-to-webp';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { useI18n } from '../../i18n/runtime';
import { usePasteFiles, isPdf } from '../../lib/paste';
import { zip } from '@core/archive/zip';
import { supportedOutputs } from '@core/image/convert';
import { dpiFor, dpiToScale, renderSize, type OutputKind } from '@core/pdf/plan';
import { openPdf, pageSizes, drawPage, PdfPasswordError } from '@core/pdf/view/pdfjs';
import { WEBP_PRESETS, presetById, webpName, type WebpPresetId } from '@core/pdf/view/webp';
import copy from '../../catalogue/pdf-to-webp/copy';

/**
 * PDF to WebP (English only; see src/catalogue).
 *
 * PDF to Images offers JPEG and PNG; this is the same job with WebP out. Two
 * choices, both outcomes: what the pictures are for, which sets the resolution
 * exactly as PDF to Images does, and whether a small file or crisp text
 * matters more, which sets the WebP quality.
 *
 * Asked for a format it cannot write, canvas.toBlob quietly returns a PNG.
 * So support is probed first (core/image/convert), and each page's result is
 * checked again, rather than saving PNG bytes under a .webp name.
 */

interface Out {
  name: string;
  url: string;
  bytes: number;
  width: number;
  height: number;
}

const PASSWORD = 'This PDF is locked with a password. Remove the password first with Password-protect a PDF, then try again.';
const FAILED = 'This PDF could not be converted. It may be damaged, or not a PDF at all.';
const NO_WEBP = 'nowebp';

const kb = (n: number) => (n < 1024 * 1024 ? `${(n / 1024).toFixed(1)} KB` : `${(n / 1024 / 1024).toFixed(2)} MB`);

export default function Tool() {
  const { path } = useI18n();
  useSeo('pdf-to-webp', copy);

  const [file, setFile] = createSignal<File | null>(null);
  const [canWebp, setCanWebp] = createSignal<boolean | null>(null);
  const [kind, setKind] = createSignal<OutputKind>('screen');
  const [preset, setPreset] = createSignal<WebpPresetId>('balanced');
  const [images, setImages] = createSignal<Out[]>([]);
  const [archive, setArchive] = createSignal<{ url: string; bytes: number } | null>(null);
  const [progress, setProgress] = createSignal(0);
  const [busy, setBusy] = createSignal(false);
  const [error, setError] = createSignal('');
  let generation = 0;

  onMount(() => {
    void supportedOutputs().then((formats) => setCanWebp(formats.includes('image/webp')));
  });

  const clear = () => {
    for (const i of images()) URL.revokeObjectURL(i.url);
    const a = archive();
    if (a) URL.revokeObjectURL(a.url);
    setImages([]);
    setArchive(null);
  };
  onCleanup(() => {
    generation++;
    clear();
  });

  function accept(f: File) {
    generation++;
    clear();
    setError('');
    setProgress(0);
    setBusy(false);
    setFile(f);
  }
  usePasteFiles(isPdf, (files) => accept(files[0]!));

  async function run() {
    const source = file();
    if (!source) {
      setError('Choose a PDF first.');
      return;
    }
    const mine = ++generation;
    clear();
    setError('');
    setBusy(true);
    setProgress(0);
    const quality = presetById(preset()).quality;
    const scale = dpiToScale(dpiFor(kind()));
    const out: Out[] = [];
    const parts: { name: string; bytes: Uint8Array }[] = [];
    try {
      const pdf = await openPdf(source);
      try {
        const sizes = await pageSizes(pdf.doc);
        for (let i = 1; i <= sizes.length; i++) {
          if (mine !== generation) return;
          const size = renderSize(sizes[i - 1]!.width, sizes[i - 1]!.height, scale);
          const canvas = document.createElement('canvas');
          canvas.width = size.width;
          canvas.height = size.height;
          try {
            await drawPage(pdf.doc, i, canvas, size.scale).promise;
            const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/webp', quality));
            if (!blob || blob.type !== 'image/webp') throw new Error(NO_WEBP);
            const bytes = new Uint8Array(await blob.arrayBuffer());
            const name = webpName(source.name, i);
            parts.push({ name, bytes });
            out.push({ name, url: URL.createObjectURL(blob), bytes: bytes.byteLength, width: size.width, height: size.height });
          } finally {
            // One page of pixels at a time: a long document never holds them all.
            canvas.width = 0;
            canvas.height = 0;
          }
          setProgress(i / sizes.length);
        }
      } finally {
        pdf.close();
      }
      if (mine !== generation) return;
      setImages(out);
      if (parts.length > 1) {
        const bytes = zip(parts);
        setArchive({ url: URL.createObjectURL(new Blob([bytes as BlobPart], { type: 'application/zip' })), bytes: bytes.byteLength });
      }
    } catch (err) {
      for (const o of out) URL.revokeObjectURL(o.url);
      if (mine !== generation) return;
      if (err instanceof Error && err.message === NO_WEBP) setCanWebp(false);
      else setError(err instanceof PdfPasswordError ? PASSWORD : FAILED);
    } finally {
      if (mine === generation) setBusy(false);
    }
  }

  const total = () => images().reduce((s, i) => s + i.bytes, 0);

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="pdf-to-webp" preview={Preview}>
        {copy.heroNote}
      </ToolHero>

      <div class="mt-8 space-y-6">
        <Show when={canWebp() === false}>
          <p class="rounded border border-warning bg-warning-soft p-3 text-sm text-fg" role="alert">
            This browser cannot save WebP images. Asked for one, it hands back a PNG instead, which is the case in Safari on a Mac, iPhone or iPad. Open
            this page in Chrome, Edge or Firefox, or use{' '}
            <a href={path('pdf-to-images')} class="text-accent underline">
              PDF to Images
            </a>{' '}
            for JPEG or PNG.
          </p>
        </Show>

        <div>
          <PdfFileInput id="pdf-to-webp-file" onFile={accept} hint="Or paste one with Ctrl+V. The PDF is converted in this tab and is not uploaded." />
          <Show when={file()}>{(f) => <p class="mt-2 text-xs text-muted">{f().name}, {kb(f().size)}</p>}</Show>
        </div>

        <div>
          <label class="mb-2 block text-sm font-medium">What are the pictures for?</label>
          <SegmentedControl
            aria-label="What are the pictures for?"
            options={[
              { value: 'screen' as const, label: 'Screen or web' },
              { value: 'print' as const, label: 'Printing' },
            ]}
            value={kind()}
            onChange={setKind}
          />
          <p class="mt-2 text-xs text-muted">Pages are drawn at {dpiFor(kind())} DPI.</p>
        </div>

        <div>
          <label class="mb-2 block text-sm font-medium">What matters more?</label>
          <SegmentedControl
            aria-label="What matters more?"
            options={WEBP_PRESETS.map((p) => ({ value: p.id, label: p.label }))}
            value={preset()}
            onChange={setPreset}
          />
          <p class="mt-2 text-xs text-muted">Smallest file can blur fine print. Sharpest text keeps small type crisp in a larger file.</p>
        </div>

        <Show when={error()}>
          <p class="rounded border border-danger bg-danger-soft p-3 text-sm text-fg" role="alert">
            {error()}{' '}
            <Show when={error() === PASSWORD}>
              <a href={path('pdf-password')} class="text-accent underline">Open the password tool</a>
            </Show>
          </p>
        </Show>

        <Button onClick={() => void run()} disabled={busy() || canWebp() === false}>
          {busy() ? `Converting… ${Math.round(progress() * 100)}%` : 'Convert to WebP'}
        </Button>

        <Show when={images().length > 0}>
          <div class="space-y-3">
            <p class="rounded border border-success bg-success-soft p-3 text-sm text-fg" role="status">
              {images().length === 1 ? '1 page converted' : `${images().length} pages converted`}, {kb(total())} in all.
            </p>
            <Show when={archive()}>
              {(a) => (
                <a
                  href={a().url}
                  download={`${(file()?.name ?? 'pages').replace(/\.pdf$/i, '')}-webp.zip`}
                  class="inline-flex min-h-11 items-center rounded bg-accent px-4 text-sm font-medium text-accent-fg no-underline"
                >
                  Download all as .zip ({kb(a().bytes)})
                </a>
              )}
            </Show>
            <ul class="grid list-none grid-cols-2 gap-3 p-0 sm:grid-cols-3">
              <For each={images()}>
                {(img) => (
                  <li class="rounded border border-border bg-surface p-2">
                    <img src={img.url} alt={img.name} class="block w-full rounded" loading="lazy" />
                    <p class="mt-2 truncate text-xs text-fg">{img.name}</p>
                    <p class="text-xs text-muted">
                      {img.width} × {img.height}, {kb(img.bytes)}
                    </p>
                    <a href={img.url} download={img.name} class="mt-2 inline-block text-xs font-medium text-accent no-underline">
                      Download
                    </a>
                  </li>
                )}
              </For>
            </ul>
          </div>
        </Show>
      </div>
      <ToolContent route="pdf-to-webp" copy={copy} />
    </main>
  );
}
