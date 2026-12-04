import { createSignal, For, onCleanup, Show } from 'solid-js';
import { A } from '@solidjs/router';
import ToolHero from '../../components/ToolHero';
import { Preview } from '../previews/exif-viewer';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { usePasteFiles, isImage } from '../../lib/paste';
import { pathFor } from '../../i18n/routes';
import { runOnce, workerOrNull } from '@core/workers/once';
import { readExif, viewExif, type ExifView } from '@core/metadata/exif-view';
import copy from '../../catalogue/exif-viewer/copy';

const size = (n: number) => (n < 1024 * 1024 ? `${(n / 1024).toFixed(1)} KB` : `${(n / 1024 / 1024).toFixed(1)} MB`);

const makeWorker = workerOrNull(() => new Worker(new URL('../../core/metadata/exif.worker.ts', import.meta.url), { type: 'module' }));

/** Formats a browser can draw in an <img>; HEIC and TIFF are read for metadata but not shown. */
const DRAWABLE = /^image\/(jpeg|png|webp|avif|gif)$/;

/**
 * EXIF Viewer (English only; see src/catalogue). The photo is parsed in a
 * worker on this device. Location is shown as numbers only: sending it to a
 * map service would hand the very thing this page warns about to a third party.
 */
export default function Tool() {
  useSeo('exif-viewer', copy);
  const [file, setFile] = createSignal<File | null>(null);
  const [view, setView] = createSignal<ExifView | null>(null);
  const [thumb, setThumb] = createSignal('');
  const [busy, setBusy] = createSignal(false);
  const [error, setError] = createSignal('');
  const [copied, setCopied] = createSignal(false);
  const [dragging, setDragging] = createSignal(false);
  let run = 0;

  const dropThumb = () => {
    if (thumb()) URL.revokeObjectURL(thumb());
    setThumb('');
  };
  onCleanup(dropThumb);

  async function accept(f: File) {
    const mine = ++run;
    dropThumb();
    setFile(f);
    setView(null);
    setError('');
    setBusy(true);
    if (DRAWABLE.test(f.type)) setThumb(URL.createObjectURL(f));
    try {
      const tags = await runOnce<Blob, Awaited<ReturnType<typeof readExif>>>(makeWorker, f, { fallback: readExif });
      if (mine === run) setView(viewExif(tags));
    } catch {
      if (mine === run) setError('This file could not be read. It may not be a photo, or it may be damaged.');
    } finally {
      if (mine === run) setBusy(false);
    }
  }
  usePasteFiles(isImage, (files) => void accept(files[0]!));

  async function copyCoords(text: string) {
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  const quiet =
    'inline-flex min-h-11 items-center rounded border border-border bg-transparent px-3 text-sm font-medium text-fg transition hover:border-accent';

  return (
    <main
      class="mx-auto max-w-2xl px-6 py-12"
      onDragOver={(e) => {
        if (!e.dataTransfer?.types.includes('Files')) return;
        e.preventDefault();
        setDragging(true);
      }}
      onDragLeave={(e) => {
        if (e.relatedTarget === null) setDragging(false);
      }}
      onDrop={(e) => {
        const f = e.dataTransfer?.files[0];
        setDragging(false);
        if (!f) return;
        e.preventDefault();
        void accept(f);
      }}
    >
      <ToolHero title={copy.heroTitle} tool="exif-viewer" preview={Preview}>
        {copy.heroNote}
      </ToolHero>

      <div class="mt-8 space-y-6">
        <div class={`rounded border border-dashed p-4 ${dragging() ? 'border-accent bg-accent-soft' : 'border-border bg-surface'}`}>
          <label class="mb-2 block text-sm font-medium" for="exif-viewer-file">
            Photo
          </label>
          <input
            id="exif-viewer-file"
            type="file"
            accept="image/*,.heic,.heif,.tif,.tiff"
            onChange={(e) => {
              const f = e.currentTarget.files?.[0];
              if (f) void accept(f);
            }}
            class="box-border block w-full cursor-pointer rounded border border-border bg-bg p-2 text-sm text-fg file:me-3 file:cursor-pointer file:rounded file:border-0 file:bg-accent file:px-3 file:py-1.5 file:text-accent-fg"
          />
          <p class="mt-2 text-xs text-muted">Or drop a photo anywhere on this page, or paste one. It is read here and never uploaded.</p>
        </div>

        <Show when={file()}>
          {(f) => (
            <div class="flex items-center gap-4">
              <Show when={thumb()}>
                <img src={thumb()} alt="" class="h-20 w-20 shrink-0 rounded border border-border object-cover" />
              </Show>
              <p class="text-sm text-muted">
                <span class="break-all font-medium text-fg">{f().name}</span> · {size(f().size)}
              </p>
            </div>
          )}
        </Show>

        <Show when={busy()}>
          <p class="text-sm text-muted" role="status">Reading the metadata…</p>
        </Show>
        <Show when={error()}>
          <p class="rounded border border-danger bg-danger-soft p-3 text-sm text-fg" role="alert">{error()}</p>
        </Show>

        <Show when={view()}>
          {(v) => (
            <div class="space-y-5">
              <Show
                when={!v().empty}
                fallback={
                  <p class="rounded border border-success bg-success-soft p-3 text-sm text-fg" role="status">
                    No metadata found. This photo carries no location, camera or date fields that this tool can read.
                  </p>
                }
              >
                <Show
                  when={v().gps}
                  fallback={
                    <p class="rounded border border-border bg-surface p-3 text-sm text-fg" role="status">
                      No location in this file. {v().tagCount.toLocaleString('en')} other fields are listed below.
                    </p>
                  }
                >
                  {(g) => (
                    <div class="space-y-3 rounded border border-danger bg-danger-soft p-4 text-sm text-fg" role="alert">
                      <p>
                        <strong>This photo records where it was taken.</strong> Anyone you send the original file to can read these
                        coordinates, to within a few metres.
                      </p>
                      <p class="font-mono text-base">{g().decimal}</p>
                      <p class="font-mono">{g().dms}</p>
                      <div class="flex flex-wrap items-center gap-2">
                        <button type="button" class={quiet} onClick={() => void copyCoords(g().decimal)}>
                          {copied() ? 'Copied' : 'Copy coordinates'}
                        </button>
                        <A href={pathFor('metadata-remove', 'en')} class="inline-flex min-h-11 items-center rounded bg-accent px-4 text-sm font-medium text-accent-fg no-underline">
                          Remove the location
                        </A>
                      </div>
                    </div>
                  )}
                </Show>

                <For each={v().sections}>
                  {(s) => (
                    <section>
                      <h2 class="mb-2 text-sm font-semibold text-fg">{s.title}</h2>
                      <div class="overflow-hidden rounded border border-border">
                        <table class="w-full text-sm">
                          <tbody>
                            <For each={s.rows}>
                              {(r) => (
                                <tr class="border-b border-border last:border-0">
                                  <th scope="row" class="w-44 bg-surface px-3 py-2 text-left align-top font-medium text-muted">
                                    {r.label}
                                  </th>
                                  <td class={`break-all px-3 py-2 ${r.sensitive ? 'font-semibold text-danger' : 'text-fg'}`}>{r.value}</td>
                                </tr>
                              )}
                            </For>
                          </tbody>
                        </table>
                      </div>
                    </section>
                  )}
                </For>
                <p class="text-xs text-muted">
                  Fields in red can identify a place, a device or a person. To post this photo without them,{' '}
                  <A href={pathFor('metadata-remove', 'en')} class="text-accent underline">
                    remove its metadata
                  </A>
                  .
                </p>
              </Show>
            </div>
          )}
        </Show>
      </div>
      <ToolContent route="exif-viewer" copy={copy} />
    </main>
  );
}
