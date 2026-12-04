import { createSignal, For, Show } from 'solid-js';
import ToolHero from '../../components/ToolHero';
import { GhostButton, NumberField } from '../../components/DesignControls';
import { Preview } from '../previews/image-dimensions';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { ErrorNote, ImagePicker, Pills, kb } from '../../components/ImageGeometryShell';
import { decodeImage } from '@core/image/canvas-codec';
import { describeImage } from '@core/image/geometry/dimensions';
import { printQuality } from '@core/units/print-dpi';
import copy from '../../catalogue/image-dimensions/copy';

/**
 * Image Dimensions (English only; see src/catalogue).
 *
 * Choosing pictures is the whole action: each is opened once to read its
 * size, then let go, so a folder of large photos does not sit in memory.
 * The size is the one people see, after the camera's orientation tag is
 * applied, because that is the size every other tool here works with.
 * The maths is the Resolution Calculator's (src/core/units).
 */

interface Row {
  id: number;
  name: string;
  bytes: number;
  width: number;
  height: number;
}

type DpiChoice = '72' | '150' | '300' | 'custom';
const DPIS: ReadonlyArray<{ value: DpiChoice; label: string }> = [
  { value: '300', label: '300 dpi (photo print)' },
  { value: '150', label: '150 dpi (poster)' },
  { value: '72', label: '72 dpi' },
  { value: 'custom', label: 'Other' },
];

const MAX_FILES = 100;

export default function ImageDimensions() {
  useSeo('image-dimensions', copy);
  const [rows, setRows] = createSignal<Row[]>([]);
  const [error, setError] = createSignal('');
  const [busy, setBusy] = createSignal(false);
  const [dpiChoice, setDpiChoice] = createSignal<DpiChoice>('300');
  const [customDpi, setCustomDpi] = createSignal(240);
  let next = 1;

  const dpi = () => {
    const c = dpiChoice();
    const n = c === 'custom' ? customDpi() : Number(c);
    return Number.isFinite(n) && n > 0 ? n : 300;
  };

  async function add(files: File[]) {
    setError('');
    setBusy(true);
    const room = MAX_FILES - rows().length;
    const problems: string[] = [];
    if (files.length > room) problems.push(`Only ${MAX_FILES} pictures can be listed at once; the rest were left out.`);
    const fresh: Row[] = [];
    for (const file of files.slice(0, Math.max(0, room))) {
      try {
        const image = await decodeImage(file);
        fresh.push({ id: next++, name: file.name || 'Pasted picture', bytes: file.size, width: image.width, height: image.height });
        image.close();
      } catch {
        problems.push(`${file.name || 'That file'} could not be read as a picture.`);
      }
    }
    setRows([...rows(), ...fresh]);
    setError(problems.join(' '));
    setBusy(false);
  }

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="image-dimensions" preview={Preview}>
        {copy.heroNote}
      </ToolHero>

      <div class="mt-8 space-y-6">
        <ImagePicker
          id="dimensions-file"
          multiple
          onFiles={(f) => void add(f)}
          hint={`Choose one picture or up to ${MAX_FILES}. Each is opened on your device to read its size; nothing is uploaded.`}
        />

        <Show when={busy()}>
          <p class="text-sm text-muted" role="status">Reading…</p>
        </Show>
        <Show when={error()}>
          <ErrorNote>{error()}</ErrorNote>
        </Show>

        <Show when={rows().length > 0}>
          <Pills label="Print size at" options={DPIS} value={dpiChoice()} onChange={setDpiChoice} />
          <Show when={dpiChoice() === 'custom'}>
            <NumberField id="dimensions-dpi" label="Dots per inch" value={customDpi()} min={1} step={1} unit="dpi" onChange={setCustomDpi} />
          </Show>

          <ul class="m-0 list-none space-y-3 p-0">
            <For each={rows()}>
              {(r) => {
                const d = () => describeImage(r.width, r.height, dpi());
                return (
                  <li class="rounded border border-border bg-surface p-4">
                    <div class="flex flex-wrap items-baseline justify-between gap-2">
                      <p class="m-0 min-w-0 break-words text-sm font-medium text-fg">{r.name}</p>
                      <button
                        type="button"
                        class="cursor-pointer border-0 bg-transparent p-0 text-xs text-accent underline"
                        aria-label={`Remove ${r.name}`}
                        onClick={() => setRows(rows().filter((x) => x.id !== r.id))}
                      >
                        Remove
                      </button>
                    </div>
                    <p class="m-0 mt-1 font-mono text-2xl font-bold text-fg">{d().size}</p>
                    <dl class="m-0 mt-3 grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-1 text-sm">
                      <dt class="text-muted">Aspect ratio</dt>
                      <dd class="m-0 font-mono text-fg">{d().ratio} ({d().decimal}:1)</dd>
                      <dt class="text-muted">Nearest common</dt>
                      <dd class="m-0 font-mono text-fg">{d().nearest}{d().nearestExact ? ' (exact)' : ' (close, not exact)'}</dd>
                      <dt class="text-muted">Megapixels</dt>
                      <dd class="m-0 font-mono text-fg">{d().megapixels}</dd>
                      <dt class="text-muted">File size</dt>
                      <dd class="m-0 font-mono text-fg">{kb(r.bytes)}</dd>
                      <dt class="text-muted">Print at {dpi()} dpi</dt>
                      <dd class="m-0 font-mono text-fg">
                        {d().printIn}, {d().printCm}
                      </dd>
                    </dl>
                    <p class="m-0 mt-2 text-xs text-muted">At {dpi()} dpi: {printQuality(dpi()).toLowerCase()}.</p>
                  </li>
                );
              }}
            </For>
          </ul>

          <GhostButton onClick={() => setRows([])}>Clear the list</GhostButton>
        </Show>
      </div>
      <ToolContent route="image-dimensions" copy={copy} />
    </main>
  );
}
