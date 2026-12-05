import { createEffect, createSignal, For, onCleanup, Show } from 'solid-js';
import { Button, SegmentedControl } from '../../lib/zen';
import ToolHero from '../../components/ToolHero';
import { FieldLabel, GhostButton, RangeField, SelectField, download, useCopy } from '../../components/DesignControls';
import { IMAGE_ACCEPT, usePageDrop } from '../../components/ImagePicker';
import { Preview } from '../previews/sprite-sheet-generator';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { usePasteImages } from '../../lib/paste';
import { decodeImage, type DecodedImage } from '@core/image/canvas-codec';
import { MAX_SPRITES, checkSheet, packGrid, packTight, paintSheet, spriteCss, spriteJson, spriteNames, type SheetRequest } from '@core/design/sprite-pack';
import { runOnce, workerOrNull } from '@core/workers/once';
import copy from '../../catalogue/sprite-sheet-generator/copy';

const SHEET = 'sprite-sheet.png';
const PREVIEW_MAX = 640;

interface Item {
  id: number;
  file: string;
  image: DecodedImage;
}

function paintHere(r: SheetRequest): Promise<Blob> {
  const canvas = document.createElement('canvas');
  canvas.width = r.packed.width;
  canvas.height = r.packed.height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return Promise.reject(new Error('This browser could not make a drawing surface that large.'));
  paintSheet(ctx, r);
  return new Promise((resolve, reject) => canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('The PNG could not be made.'))), 'image/png'));
}

/** Sprite Sheet Generator (English only; see src/catalogue). Packing is core/design/sprite-pack. */
export default function Tool() {
  useSeo('sprite-sheet-generator', copy);
  const [items, setItems] = createSignal<Item[]>([]);
  const [layout, setLayout] = createSignal<'grid' | 'tight'>('grid');
  const [columns, setColumns] = createSignal('auto');
  const [padding, setPadding] = createSignal(2);
  const [output, setOutput] = createSignal<'css' | 'json'>('css');
  const [error, setError] = createSignal('');
  const [busy, setBusy] = createSignal(false);
  const { copied, copy: copyText } = useCopy();
  let nextId = 0;

  onCleanup(() => items().forEach((i) => i.image.close()));

  async function add(files: File[]) {
    setError('');
    const room = MAX_SPRITES - items().length;
    if (room <= 0) return setError(`A sheet here holds up to ${MAX_SPRITES} pictures.`);
    const bad: string[] = [];
    const added: Item[] = [];
    for (const f of files.slice(0, room)) {
      try {
        added.push({ id: nextId++, file: f.name, image: await decodeImage(f) });
      } catch {
        bad.push(f.name);
      }
    }
    setItems((all) => [...all, ...added]);
    const msgs = [];
    if (bad.length) msgs.push(`${bad.join(', ')} could not be read as ${bad.length === 1 ? 'an image' : 'images'}.`);
    if (files.length > room) msgs.push(`Only the first ${room} were added: a sheet here holds up to ${MAX_SPRITES} pictures.`);
    setError(msgs.join(' '));
  }
  usePasteImages((files) => void add(files));
  const over = usePageDrop((files) => void add(files));

  const remove = (id: number) =>
    setItems((all) => {
      all.find((i) => i.id === id)?.image.close();
      return all.filter((i) => i.id !== id);
    });

  const names = () => spriteNames(items().map((i) => i.file));
  const packed = () => {
    const boxes = items().map((i) => ({ w: i.image.width, h: i.image.height }));
    const p = Math.max(0, Math.round(padding()));
    return layout() === 'grid' ? packGrid(boxes, { padding: p, columns: columns() === 'auto' ? undefined : Number(columns()) }) : packTight(boxes, p);
  };
  const sheetError = () => checkSheet(packed());
  const code = () => (output() === 'css' ? spriteCss(packed(), names(), SHEET) : spriteJson(packed(), names(), SHEET));

  let canvas: HTMLCanvasElement | undefined;
  createEffect(() => {
    const p = packed();
    const list = items();
    if (!canvas || list.length === 0 || sheetError()) return;
    const k = Math.min(1, PREVIEW_MAX / Math.max(p.width, p.height));
    canvas.width = Math.max(1, Math.round(p.width * k));
    canvas.height = Math.max(1, Math.round(p.height * k));
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    paintSheet(ctx, { bitmaps: list.map((i) => i.image.bitmap), packed: p }, k);
  });

  async function save() {
    if (items().length === 0 || sheetError()) return;
    setBusy(true);
    setError('');
    try {
      const make = typeof OffscreenCanvas === 'undefined' ? null : workerOrNull(() => new Worker(new URL('../../core/design/sprite.worker.ts', import.meta.url), { type: 'module' }));
      // Bitmaps are copied to the worker, not transferred: the preview still needs them.
      const blob = await runOnce<SheetRequest, Blob>(make, { bitmaps: items().map((i) => i.image.bitmap), packed: packed() }, { fallback: paintHere });
      download(blob, SHEET, 'image/png');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'The PNG could not be made.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <main class="mx-auto max-w-5xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="sprite-sheet-generator" preview={Preview}>
        {copy.heroNote}
      </ToolHero>
      <div class="mt-8 grid grid-cols-[minmax(0,1fr)] gap-6 md:grid-cols-[minmax(0,20rem)_minmax(0,1fr)]">
        <div class="space-y-4">
          <div class={`rounded border border-dashed p-4 ${over() ? 'border-accent bg-accent-soft' : 'border-border bg-surface'}`}>
            <label class="mb-2 block text-sm font-medium" for="sprite-files">
              Images
            </label>
            <input
              id="sprite-files"
              type="file"
              multiple
              accept={IMAGE_ACCEPT}
              onChange={(e) => {
                const fs = Array.from(e.currentTarget.files ?? []);
                e.currentTarget.value = '';
                if (fs.length) void add(fs);
              }}
              class="box-border block w-full cursor-pointer rounded border border-border bg-bg p-2 text-sm text-fg file:me-3 file:cursor-pointer file:rounded file:border-0 file:bg-accent file:px-3 file:py-1.5 file:text-accent-fg"
            />
            <p class="mb-0 mt-2 text-xs text-muted">Choose several at once, add more later, or drop or paste them. They are packed here and never uploaded.</p>
          </div>

          <div class="space-y-4 rounded border border-border bg-surface p-4">
            <SegmentedControl
              aria-label="Layout"
              value={layout()}
              onChange={setLayout}
              options={[
                { value: 'grid', label: 'Grid' },
                { value: 'tight', label: 'Tight' },
              ]}
            />
            <p class="m-0 text-xs text-muted">
              {layout() === 'grid' ? 'Equal cells, the size of the largest picture. Best for animation frames.' : 'Rows of pictures, tallest first. Best for icons of mixed sizes.'}
            </p>
            <Show when={layout() === 'grid'}>
              <SelectField
                id="sprite-columns"
                label="Columns"
                value={columns()}
                options={[{ value: 'auto', label: 'Automatic (near square)' }, ...Array.from({ length: 16 }, (_, i) => ({ value: String(i + 1), label: String(i + 1) }))]}
                onChange={setColumns}
              />
            </Show>
            <RangeField id="sprite-padding" label="Padding" value={padding()} min={0} max={32} unit="px" onChange={setPadding} />
          </div>

          <Show when={items().length > 0}>
            <ul class="m-0 max-h-72 list-none space-y-1 overflow-auto p-0">
              <For each={items()}>
                {(item, i) => (
                  <li class="flex items-center justify-between gap-2 border-b border-border py-1 text-xs">
                    <span class="min-w-0 truncate font-mono">.sprite-{names()[i()]}</span>
                    <span class="shrink-0 text-muted">
                      {item.image.width} × {item.image.height}
                    </span>
                    <button type="button" class="shrink-0 cursor-pointer border-0 bg-transparent p-1 text-xs text-accent underline" onClick={() => remove(item.id)} aria-label={`Remove ${item.file}`}>
                      Remove
                    </button>
                  </li>
                )}
              </For>
            </ul>
          </Show>
        </div>

        <div class="min-w-0 space-y-4">
          <Show when={error()}>
            <p class="m-0 rounded border border-danger bg-danger-soft p-3 text-sm text-fg" role="alert">
              {error()}
            </p>
          </Show>
          <Show when={items().length > 0} fallback={<p class="m-0 text-sm text-muted">Add two or more pictures to build a sheet.</p>}>
            <Show
              when={!sheetError()}
              fallback={
                <p class="m-0 rounded border border-danger bg-danger-soft p-3 text-sm text-fg" role="alert">
                  {sheetError()}
                </p>
              }
            >
              <p class="m-0 text-sm" role="status">
                {items().length} {items().length === 1 ? 'image' : 'images'} · sheet {packed().width} × {packed().height} px
              </p>
              <canvas
                ref={canvas}
                role="img"
                aria-label="Sprite sheet preview"
                class="block h-auto max-w-full rounded border border-border"
                style={{ background: 'repeating-conic-gradient(var(--zen-color-muted) 0 25%, var(--zen-color-background) 0 50%) 0 0 / 12px 12px' }}
              />
              <Button onClick={() => void save()} disabled={busy()}>
                {busy() ? 'Painting…' : `Download ${SHEET}`}
              </Button>
            </Show>
          </Show>

          <div>
            <div class="mb-2 flex flex-wrap items-center justify-between gap-2">
              <FieldLabel for="sprite-code">{output() === 'css' ? 'CSS' : 'JSON frame map'}</FieldLabel>
              <SegmentedControl
                aria-label="Code"
                value={output()}
                onChange={setOutput}
                options={[
                  { value: 'css', label: 'CSS' },
                  { value: 'json', label: 'JSON' },
                ]}
              />
            </div>
            <textarea
              id="sprite-code"
              readOnly
              value={items().length ? code() : ''}
              rows={12}
              spellcheck={false}
              class="box-border w-full rounded border border-border bg-surface p-3 font-mono text-xs text-fg"
            />
            <div class="mt-2 flex flex-wrap gap-2">
              <GhostButton onClick={() => void copyText('code', code())} disabled={items().length === 0}>
                {copied() === 'code' ? 'Copied' : output() === 'css' ? 'Copy CSS' : 'Copy JSON'}
              </GhostButton>
              <GhostButton
                onClick={() => (output() === 'css' ? download(code(), 'sprite-sheet.css', 'text/css') : download(code(), 'sprite-sheet.json', 'application/json'))}
                disabled={items().length === 0}
              >
                {output() === 'css' ? 'Download sprite-sheet.css' : 'Download sprite-sheet.json'}
              </GhostButton>
            </div>
            <p class="m-0 mt-2 text-xs text-muted">
              Use a sprite in HTML as <code>&lt;span class="sprite sprite-{names()[0] ?? 'name'}"&gt;&lt;/span&gt;</code>. The JSON is the hash format Phaser and PixiJS load.
            </p>
          </div>
        </div>
      </div>
      <ToolContent route="sprite-sheet-generator" copy={copy} />
    </main>
  );
}
