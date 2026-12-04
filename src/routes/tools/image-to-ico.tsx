import { createSignal, For, onCleanup, Show } from 'solid-js';
import { Button, SegmentedControl } from '../../lib/zen';
import ToolHero from '../../components/ToolHero';
import { CheckField } from '../../components/DesignControls';
import { ImagePicker, usePageDrop, blobOf } from '../../components/ImagePicker';
import { Preview } from '../previews/image-to-ico';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { usePasteImages } from '../../lib/paste';
import { decodeImage, type DecodedImage } from '@core/image/canvas-codec';
import { BASE_SIZES, EXTRA_SIZES, buildIco, icoName, squareSource, type SquareMode } from '@core/image/ico/ico';
import { fileSize } from '@core/image/view/zoom';
import copy from '../../catalogue/image-to-ico/copy';

const ALL_SIZES = [...BASE_SIZES, ...EXTRA_SIZES];

interface Made {
  ico: { url: string; name: string; bytes: number };
  pngs: { size: number; url: string; name: string; bytes: number }[];
}

/**
 * One square icon of `size`. A canvas shrinking a photo straight to 16 px
 * samples too few source pixels and comes out speckled, so it is halved in
 * steps first and only the last step lands on the exact size.
 */
function renderSquare(image: DecodedImage, size: number, mode: SquareMode): HTMLCanvasElement {
  const s = squareSource(image.width, image.height, mode);
  let src: CanvasImageSource = image.bitmap;
  let sx = s.sx;
  let sy = s.sy;
  let sw = s.sw;
  let sh = s.sh;
  const target = Math.max(s.dw, s.dh) * size;
  while (Math.max(sw, sh) > target * 2) {
    const step = document.createElement('canvas');
    step.width = Math.max(1, Math.round(sw / 2));
    step.height = Math.max(1, Math.round(sh / 2));
    const sctx = step.getContext('2d')!;
    sctx.imageSmoothingQuality = 'high';
    sctx.drawImage(src, sx, sy, sw, sh, 0, 0, step.width, step.height);
    src = step;
    sx = 0;
    sy = 0;
    sw = step.width;
    sh = step.height;
  }
  const out = document.createElement('canvas');
  out.width = size;
  out.height = size;
  const ctx = out.getContext('2d')!;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(src, sx, sy, sw, sh, s.dx * size, s.dy * size, s.dw * size, s.dh * size);
  return out;
}

/** Image to ICO (English only; see src/catalogue). The ICO container is written by core/image/ico. */
export default function Tool() {
  useSeo('image-to-ico', copy);
  const [image, setImage] = createSignal<DecodedImage | null>(null);
  const [name, setName] = createSignal('');
  const [mode, setMode] = createSignal<SquareMode>('pad');
  const [sizes, setSizes] = createSignal<number[]>([...BASE_SIZES]);
  const [made, setMade] = createSignal<Made | null>(null);
  const [error, setError] = createSignal('');
  const [busy, setBusy] = createSignal(false);

  const clearMade = () => {
    const m = made();
    if (m) [m.ico.url, ...m.pngs.map((p) => p.url)].forEach((u) => URL.revokeObjectURL(u));
    setMade(null);
  };
  onCleanup(() => {
    clearMade();
    image()?.close();
  });

  async function accept(file: File) {
    setError('');
    clearMade();
    try {
      const decoded = await decodeImage(file);
      image()?.close();
      setName(file.name);
      setImage(decoded);
    } catch {
      setError(`${file.name} could not be read as an image. It may be damaged, or in a format this browser cannot open.`);
    }
  }
  usePasteImages((files) => void accept(files[0]!));
  const over = usePageDrop((files) => void accept(files[0]!));

  const toggle = (size: number, on: boolean) => {
    clearMade();
    setSizes((all) => (on ? [...all, size] : all.filter((s) => s !== size)).sort((a, b) => a - b));
  };

  async function make() {
    const img = image();
    if (!img || sizes().length === 0) return;
    clearMade();
    setError('');
    setBusy(true);
    try {
      const stem = icoName(name()).replace(/\.ico$/, '');
      const pngs = await Promise.all(
        sizes().map(async (size) => {
          const blob = await blobOf(renderSquare(img, size, mode()));
          return { size, blob, bytes: new Uint8Array(await blob.arrayBuffer()) };
        }),
      );
      const ico = buildIco(pngs.map((p) => ({ size: p.size, png: p.bytes })));
      setMade({
        ico: { url: URL.createObjectURL(new Blob([ico as BlobPart], { type: 'image/x-icon' })), name: icoName(name()), bytes: ico.length },
        pngs: pngs.map((p) => ({ size: p.size, url: URL.createObjectURL(p.blob), name: `${stem}-${p.size}.png`, bytes: p.blob.size })),
      });
    } catch {
      setError('The icon could not be made in this browser.');
    } finally {
      setBusy(false);
    }
  }

  const list = (xs: number[]) => (xs.length === 1 ? `${xs[0]}` : `${xs.slice(0, -1).join(', ')} and ${xs[xs.length - 1]}`);
  const square = () => !image() || image()!.width === image()!.height;
  const smallest = () => (image() ? Math.min(image()!.width, image()!.height) : 0);

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="image-to-ico" preview={Preview}>
        {copy.heroNote}
      </ToolHero>

      <div class="mt-8 space-y-6">
        <ImagePicker id="image-to-ico-file" label="Image" over={over()} onFile={(f) => void accept(f)} hint="Or drop or paste an image. A square PNG of 256 pixels or more gives the sharpest icon. It is converted here and never uploaded." />
        <Show when={error()}>
          <p class="rounded border border-danger bg-danger-soft p-3 text-sm text-fg" role="alert">{error()}</p>
        </Show>

        <Show when={image()}>
          {(img) => (
            <div class="space-y-5">
              <p class="m-0 text-xs text-muted">
                {name()} · {img().width} × {img().height} px
              </p>
              <Show when={!square()}>
                <div class="space-y-2">
                  <p class="m-0 text-sm">This image is not square, and icons are. Choose how to make it square.</p>
                  <SegmentedControl
                    aria-label="Make it square"
                    value={mode()}
                    onChange={(v) => {
                      clearMade();
                      setMode(v);
                    }}
                    options={[
                      { value: 'pad', label: 'Pad with transparency' },
                      { value: 'crop', label: 'Crop to the centre' },
                    ]}
                  />
                </div>
              </Show>
              <fieldset class="m-0 min-w-0 border-0 p-0">
                <legend class="mb-1 p-0 text-sm font-medium">Sizes in the icon</legend>
                <div class="grid grid-cols-2 gap-x-4 sm:grid-cols-3">
                  <For each={ALL_SIZES}>
                    {(size) => <CheckField id={`image-to-ico-${size}`} label={`${size} × ${size}`} checked={sizes().includes(size)} onChange={(on) => toggle(size, on)} />}
                  </For>
                </div>
                <p class="m-0 text-xs text-muted">16, 32 and 48 cover browser tabs, bookmarks and the Windows desktop. 256 is for large Windows icons.</p>
              </fieldset>
              <Show when={sizes().some((s) => s > smallest())}>
                <p class="m-0 rounded border border-warning bg-warning-soft p-3 text-sm text-fg">
                  The image is smaller than {Math.max(...sizes())} pixels on its short side, so the larger sizes are enlarged and will look soft.
                </p>
              </Show>
              <Button onClick={() => void make()} disabled={busy() || sizes().length === 0}>
                {busy() ? 'Making…' : 'Make the ICO'}
              </Button>
            </div>
          )}
        </Show>

        <Show when={made()}>
          {(m) => (
            <div class="space-y-4">
              <p class="m-0 rounded border border-success bg-success-soft p-3 text-sm text-fg" role="status">
                {m().ico.name} is ready: {m().pngs.length} {m().pngs.length === 1 ? 'size' : 'sizes'} in one file ({list(m().pngs.map((p) => p.size))} px), {fileSize(m().ico.bytes)}. Each
                size is stored as a PNG inside the ICO, which Windows has read since Vista and every current browser reads.
              </p>
              <a href={m().ico.url} download={m().ico.name} class="inline-flex min-h-11 items-center rounded bg-accent px-4 text-sm font-medium text-accent-fg no-underline">
                Download {m().ico.name}
              </a>
              <div>
                <p class="mb-2 text-sm font-medium">Or each size as its own PNG</p>
                <ul class="m-0 flex list-none flex-wrap items-end gap-4 p-0">
                  <For each={m().pngs}>
                    {(p) => (
                      <li class="flex flex-col items-center gap-1">
                        <img
                          src={p.url}
                          alt={`${p.size} pixel icon`}
                          width={Math.min(p.size, 64)}
                          height={Math.min(p.size, 64)}
                          class="rounded border border-border"
                          style={{ background: 'repeating-conic-gradient(var(--zen-color-muted) 0 25%, var(--zen-color-background) 0 50%) 0 0 / 8px 8px' }}
                        />
                        <a href={p.url} download={p.name} class="text-xs text-accent underline" aria-label={`Download the ${p.size} pixel PNG`}>
                          {p.size} px PNG
                        </a>
                      </li>
                    )}
                  </For>
                </ul>
              </div>
            </div>
          )}
        </Show>
      </div>
      <ToolContent route="image-to-ico" copy={copy} />
    </main>
  );
}
