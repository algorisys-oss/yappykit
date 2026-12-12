import { createSignal, For, onCleanup, Show } from 'solid-js';
import { Button, SegmentedControl } from '../../lib/zen';
import ToolHero from '../../components/ToolHero';
import ToolContent from '../tool-content';
import { Preview } from '../previews/jpg-to-pdf-under-100kb';
import { useSeo } from '../../lib/seo';
import { usePasteImages } from '../../lib/paste';
import { move } from '@core/list';
import { decodeImage, type DecodedImage } from '@core/image/canvas-codec';
import { targetSize } from '@core/target-size';
import { pdfName, type Paper } from '@core/pdf/from-images';
import { makeImagePdfEncoder } from '@core/pdf/images-to-target';
import copy from '../../catalogue/jpg-to-pdf-under-100kb/copy';

/**
 * JPG to PDF under a size limit (English only; see src/catalogue).
 *
 * Image to PDF keeps every photo byte for byte, so its PDF is as big as the
 * photos. This page asks for the limit the form sets instead, and the
 * target-size engine finds the best JPEG quality and resolution that fits it.
 * The page layout is Image to PDF's, so the paper question is the same one.
 */

const TARGETS = [
  { value: '50kb', label: 'Under 50 KB', bytes: 50 * 1024 },
  { value: '100kb', label: 'Under 100 KB', bytes: 100 * 1024 },
  { value: '200kb', label: 'Under 200 KB', bytes: 200 * 1024 },
  { value: '500kb', label: 'Under 500 KB', bytes: 500 * 1024 },
] as const;
type TargetValue = (typeof TARGETS)[number]['value'];

/** Below this a phone photo of a certificate stops being readable, and a file that fits but cannot be read is still rejected. */
const FLOOR = { quality: 0.3, scale: 0.4 };

/** Every picture is held decoded until the PDF is made; past this a phone tab runs out of memory. */
const MAX_PICTURES = 30;

const kb = (n: number) => (n < 1024 * 1024 ? `${(n / 1024).toFixed(1)} KB` : `${(n / 1024 / 1024).toFixed(2)} MB`);

/** Phones number photos as they take them, so 2 sorts before 10. */
const byName = new Intl.Collator(undefined, { numeric: true, sensitivity: 'base' });

interface Item {
  name: string;
  sizeBytes: number;
  image: DecodedImage;
  thumbUrl: string;
}

export default function Tool() {
  useSeo('jpg-to-pdf-under-100kb', copy);

  const [items, setItems] = createSignal<Item[]>([]);
  const [skipped, setSkipped] = createSignal<string[]>([]);
  const [paper, setPaper] = createSignal<Paper>('a4');
  const [target, setTarget] = createSignal<TargetValue>('100kb');
  const [busy, setBusy] = createSignal(false);
  const [status, setStatus] = createSignal('');
  const [error, setError] = createSignal('');
  const [result, setResult] = createSignal<{ url: string; bytes: number; fits: boolean } | null>(null);

  const revoke = () => {
    const r = result();
    if (r) URL.revokeObjectURL(r.url);
  };
  onCleanup(() => {
    revoke();
    for (const it of items()) {
      it.image.close();
      URL.revokeObjectURL(it.thumbUrl);
    }
  });

  /** Any change to the question makes the old answer wrong, so it goes. */
  const invalidate = () => {
    revoke();
    setResult(null);
    setStatus('');
  };

  const edit = (next: Item[]) => {
    invalidate();
    setItems(next);
  };

  async function accept(incoming: File[]) {
    const files = [...incoming].sort((a, b) => byName.compare(a.name, b.name));
    if (files.length === 0) return;
    setBusy(true);
    setError('');
    setSkipped([]);
    setStatus('Reading the pictures…');
    const added: Item[] = [];
    const rejected: string[] = [];
    const room = MAX_PICTURES - items().length;
    try {
      for (const [i, file] of files.entries()) {
        if (i >= room) {
          rejected.push(`${file.name}: left out, because one PDF here holds up to ${MAX_PICTURES} pictures.`);
          continue;
        }
        try {
          const image = await decodeImage(file);
          added.push({ name: file.name, sizeBytes: file.size, image, thumbUrl: URL.createObjectURL(file) });
        } catch {
          rejected.push(`${file.name}: could not be read as a picture.`);
        }
      }
      edit([...items(), ...added]);
      setSkipped(rejected);
    } finally {
      setBusy(false);
      setStatus('');
    }
  }

  usePasteImages((files) => void accept(files));

  async function onPick(e: Event & { currentTarget: HTMLInputElement }) {
    const picked = [...(e.currentTarget.files ?? [])];
    // Clearing the input lets the same file be added again after it was removed.
    e.currentTarget.value = '';
    await accept(picked);
  }

  const drop = (index: number) => {
    const gone = items()[index];
    if (gone) {
      gone.image.close();
      URL.revokeObjectURL(gone.thumbUrl);
    }
    edit(items().filter((_, i) => i !== index));
  };

  async function run() {
    const list = items();
    if (list.length === 0) return;
    const budget = TARGETS.find((t) => t.value === target())!.bytes;
    setBusy(true);
    setError('');
    setStatus('Finding the best quality that fits…');
    try {
      const encoder = makeImagePdfEncoder(
        list.map((it) => ({ bitmap: it.image.bitmap, width: it.image.width, height: it.image.height })),
        paper(),
      );
      const r = await targetSize({
        encode: encoder.encode,
        budgetBytes: budget,
        searchSpace: { quality: { min: FLOOR.quality, max: 0.92 }, scale: { min: FLOOR.scale, max: 1 } },
        strategy: 'binary',
      });
      revoke();
      const url = URL.createObjectURL(new Blob([r.output as BlobPart], { type: 'application/pdf' }));
      setResult({ url, bytes: r.bytes, fits: r.withinBudget });
      const dpi = encoder.dpiAt(r.params.scale);
      const pages = list.length === 1 ? '1 page' : `${list.length} pages`;
      setStatus(
        r.withinBudget
          ? `Done: ${pages}, ${kb(r.bytes)}, under the ${kb(budget)} limit. Pictures print at ${dpi} DPI or sharper.`
          : `${kb(budget)} is out of reach for ${pages} while staying readable. The smallest readable PDF is ${kb(r.bytes)}, at ${dpi} DPI. Remove a page, crop the pictures, or choose a larger limit.`,
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'The PDF could not be made.');
      setStatus('');
    } finally {
      setBusy(false);
    }
  }

  const iconButton = 'flex h-9 w-9 cursor-pointer items-center justify-center rounded border border-border bg-bg text-fg disabled:cursor-not-allowed disabled:opacity-40';

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="jpg-to-pdf-under-100kb" preview={Preview}>
        {copy.heroNote}
      </ToolHero>

      <div class="mt-8 space-y-6">
        <div>
          <label class="mb-2 block text-sm font-medium" for="jpg-to-pdf-files">
            Photos or scans
          </label>
          <input
            id="jpg-to-pdf-files"
            type="file"
            accept="image/*,.heic,.heif"
            multiple
            onChange={(e) => void onPick(e)}
            class="block w-full cursor-pointer rounded border border-border bg-surface p-2 text-sm text-fg file:me-3 file:cursor-pointer file:rounded file:border-0 file:bg-accent file:px-3 file:py-1.5 file:text-accent-fg"
          />
          <p class="mt-2 text-xs text-muted">JPG, PNG, WebP or iPhone HEIC. Each picture becomes one page, in the order below. You can also paste pictures.</p>
        </div>

        <Show when={error()}>
          <p class="rounded border border-danger bg-danger-soft p-3 text-sm text-fg">{error()}</p>
        </Show>
        <Show when={skipped().length > 0}>
          <ul class="list-none space-y-1 rounded border border-danger bg-danger-soft p-3 text-sm text-fg">
            <For each={skipped()}>{(line) => <li>{line}</li>}</For>
          </ul>
        </Show>

        <Show when={items().length > 0}>
          <div>
            <p class="mb-2 text-sm font-medium">Pages, in order</p>
            <ol class="list-none space-y-2 p-0">
              <For each={items()}>
                {(item, i) => (
                  <li class="flex items-center gap-3 rounded border border-border bg-surface p-3">
                    <span class="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-accent text-xs font-bold text-accent-fg">{i() + 1}</span>
                    <img src={item.thumbUrl} alt="" class="h-12 w-12 shrink-0 rounded border border-border bg-bg object-cover" />
                    <span class="min-w-0 flex-1">
                      <span class="block truncate text-sm text-fg">{item.name}</span>
                      <span class="block text-xs text-muted">
                        {item.image.width} × {item.image.height} pixels, {kb(item.sizeBytes)}
                      </span>
                    </span>
                    <span class="flex shrink-0 items-center gap-1">
                      <button type="button" aria-label={`Move ${item.name} up`} disabled={i() === 0} onClick={() => edit(move(items(), i(), i() - 1))} class={iconButton}>
                        <span aria-hidden="true">↑</span>
                      </button>
                      <button
                        type="button"
                        aria-label={`Move ${item.name} down`}
                        disabled={i() === items().length - 1}
                        onClick={() => edit(move(items(), i(), i() + 1))}
                        class={iconButton}
                      >
                        <span aria-hidden="true">↓</span>
                      </button>
                      <button type="button" aria-label={`Remove ${item.name}`} onClick={() => drop(i())} class={`${iconButton} text-danger`}>
                        <span aria-hidden="true">✕</span>
                      </button>
                    </span>
                  </li>
                )}
              </For>
            </ol>
          </div>
        </Show>

        <div>
          <p class="mb-2 text-sm font-medium">Size limit</p>
          <SegmentedControl
            aria-label="Size limit"
            options={TARGETS.map((t) => ({ value: t.value, label: t.label }))}
            value={target()}
            onChange={(v: string) => {
              invalidate();
              setTarget(v as TargetValue);
            }}
          />
        </div>

        <div>
          <p class="mb-2 text-sm font-medium">Page size</p>
          <SegmentedControl
            aria-label="Page size"
            options={[
              { value: 'a4', label: 'A4' },
              { value: 'letter', label: 'US Letter' },
              { value: 'image', label: 'Same as the picture' },
            ]}
            value={paper()}
            onChange={(v: string) => {
              invalidate();
              setPaper(v as Paper);
            }}
          />
          <p class="mt-2 text-xs text-muted">Each page turns to match its picture, so a landscape photo gets a landscape page.</p>
        </div>

        <Button onClick={() => void run()} disabled={busy() || items().length === 0}>
          {busy() ? 'Working…' : 'Make the PDF'}
        </Button>

        <Show when={status()}>
          <p class="rounded border border-border bg-surface p-3 text-sm text-fg" role="status">
            {status()}
          </p>
        </Show>

        <Show when={result()}>
          {(r) => (
            <div class="space-y-3">
              <a
                href={r().url}
                download={pdfName(items().map((it) => it.name))}
                class="inline-flex items-center rounded bg-accent px-4 py-2 text-sm font-medium text-accent-fg no-underline"
              >
                Download PDF ({kb(r().bytes)})
              </a>
              <p class="text-xs text-muted">Open it and zoom in on the smallest print before you upload it.</p>
            </div>
          )}
        </Show>
      </div>

      <ToolContent route="jpg-to-pdf-under-100kb" copy={copy} />
    </main>
  );
}
