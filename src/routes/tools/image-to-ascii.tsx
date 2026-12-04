import { createMemo, createSignal, onCleanup, Show } from 'solid-js';
import { SegmentedControl } from '../../lib/zen';
import ToolHero from '../../components/ToolHero';
import { CheckField, GhostButton, RangeField, download, useCopy } from '../../components/DesignControls';
import { ImagePicker, usePageDrop } from '../../components/ImagePicker';
import { Preview } from '../previews/image-to-ascii';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { usePasteImages } from '../../lib/paste';
import { decodeImage, type DecodedImage } from '@core/image/canvas-codec';
import { CHARSETS, MAX_COLUMNS, MIN_COLUMNS, gridSize, toAscii, type CharsetId } from '@core/image/ascii/ascii';
import copy from '../../catalogue/image-to-ascii/copy';

const SETS = (Object.keys(CHARSETS) as CharsetId[]).map((id) => ({ value: id, label: CHARSETS[id].label }));

/**
 * Image to ASCII (English only; see src/catalogue). The browser's canvas
 * scales the picture down to one pixel per character, averaging as it goes;
 * at most 300 by a few hundred cells, so the mapping is quick enough for the
 * main thread and the art redraws as the controls move.
 */
export default function Tool() {
  useSeo('image-to-ascii', copy);
  const { copied, copy: copyText } = useCopy();
  const [image, setImage] = createSignal<DecodedImage | null>(null);
  const [name, setName] = createSignal('');
  const [cols, setCols] = createSignal(80);
  const [charset, setCharset] = createSignal<CharsetId>('classic');
  const [invert, setInvert] = createSignal(false);
  const [error, setError] = createSignal('');
  onCleanup(() => image()?.close());

  async function accept(file: File) {
    setError('');
    try {
      const decoded = await decodeImage(file);
      image()?.close();
      setImage(decoded);
      setName(file.name);
    } catch {
      setError(`${file.name} could not be read as an image. It may be damaged, or in a format this browser cannot open.`);
    }
  }
  usePasteImages((files) => void accept(files[0]!));
  const over = usePageDrop((files) => void accept(files[0]!));

  const art = createMemo(() => {
    const img = image();
    if (!img) return null;
    const grid = gridSize(img.width, img.height, cols());
    const canvas = document.createElement('canvas');
    canvas.width = grid.cols;
    canvas.height = grid.rows;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return null;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(img.bitmap, 0, 0, grid.cols, grid.rows);
    const { data } = ctx.getImageData(0, 0, grid.cols, grid.rows);
    return { ...grid, text: toAscii({ data, width: grid.cols, height: grid.rows }, { charset: charset(), invert: invert() }) };
  });

  const stem = () => name().replace(/\.[^.]+$/, '') || 'image';

  return (
    <main class="mx-auto max-w-4xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="image-to-ascii" preview={Preview}>
        {copy.heroNote}
      </ToolHero>

      <div class="mt-8 space-y-6">
        <ImagePicker id="image-to-ascii-file" label="Image" over={over()} onFile={(f) => void accept(f)} hint="Or drop or paste an image. It is converted here and never uploaded." />
        <Show when={error()}>
          <p class="rounded border border-danger bg-danger-soft p-3 text-sm text-fg" role="alert">{error()}</p>
        </Show>

        <div class="grid grid-cols-[minmax(0,1fr)] gap-4 rounded border border-border bg-surface p-4 sm:grid-cols-2">
          <RangeField id="image-to-ascii-width" label="Width in characters" value={cols()} min={MIN_COLUMNS} max={MAX_COLUMNS} onChange={(v) => setCols(Math.min(MAX_COLUMNS, Math.max(MIN_COLUMNS, Math.round(v))))} />
          <div>
            <p class="mb-1 text-sm font-medium">Characters</p>
            <SegmentedControl aria-label="Characters" value={charset()} onChange={setCharset} options={SETS} />
          </div>
          <CheckField id="image-to-ascii-invert" label="Invert, for light text on a dark background" checked={invert()} onChange={setInvert} />
        </div>

        <Show when={art()}>
          {(a) => (
            <section class="space-y-3" aria-label="ASCII art">
              <div class="flex flex-wrap items-center justify-between gap-2">
                <p class="m-0 text-sm text-muted" role="status">
                  {a().cols} × {a().rows} characters, {a().text.length.toLocaleString('en')} in all.
                </p>
                <div class="flex flex-wrap gap-2">
                  <GhostButton onClick={() => void copyText('art', a().text)}>{copied() === 'art' ? 'Copied' : 'Copy text'}</GhostButton>
                  <GhostButton onClick={() => download(a().text, `${stem()}-ascii.txt`)}>Download .txt</GhostButton>
                </div>
              </div>
              {/* The art scrolls inside its own box, so a 300-column result never pushes the page sideways. */}
              <pre
                tabindex="0"
                aria-label="ASCII art result"
                class={`m-0 max-h-[70vh] overflow-auto rounded border border-border p-3 font-mono leading-[1.2] ${invert() ? 'bg-fg text-bg' : 'bg-bg text-fg'}`}
                style={{ 'font-size': a().cols > 150 ? '6px' : a().cols > 100 ? '8px' : '10px' }}
              >
                {a().text}
              </pre>
            </section>
          )}
        </Show>
      </div>
      <ToolContent route="image-to-ascii" copy={copy} />
    </main>
  );
}
