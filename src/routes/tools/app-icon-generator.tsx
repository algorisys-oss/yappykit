import { createEffect, createSignal, For, onCleanup, Show } from 'solid-js';
import { Button, SegmentedControl } from '../../lib/zen';
import ToolHero from '../../components/ToolHero';
import { ColorField, RangeField } from '../../components/DesignControls';
import { ImagePicker, usePageDrop } from '../../components/ImagePicker';
import { renderJobs, zipItems } from '../../components/FaviconKit';
import { Preview } from '../previews/app-icon-generator';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { usePasteImages } from '../../lib/paste';
import { decodeImage, type DecodedImage } from '@core/image/canvas-codec';
import type { SquareMode } from '@core/image/ico/ico';
import { domCanvas, drawIcon } from '@core/image/favicon/render';
import { ADAPTIVE_SAFE, MASKABLE_SAFE, appIconPlan, appIconTextFiles } from '@core/image/app-icons/app-icons';
import { parseHex } from '@core/css/colour';
import { fileSize } from '@core/image/view/zoom';
import copy from '../../catalogue/app-icon-generator/copy';

const PREVIEW = 160;

interface Made {
  url: string;
  bytes: number;
  files: { path: string; bytes: number }[];
}

/** App Icon Generator (English only; see src/catalogue). The size lists live in core/image/app-icons. */
export default function Tool() {
  useSeo('app-icon-generator', copy);
  const [image, setImage] = createSignal<DecodedImage | null>(null);
  const [name, setName] = createSignal('');
  const [mode, setMode] = createSignal<SquareMode>('pad');
  const [padding, setPadding] = createSignal(0);
  const [background, setBackground] = createSignal('#ffffff');
  const [made, setMade] = createSignal<Made | null>(null);
  const [error, setError] = createSignal('');
  const [busy, setBusy] = createSignal(false);
  const [previews, setPreviews] = createSignal<{ adaptive: string; maskable: string; ios: string } | null>(null);

  const clearMade = () => {
    const m = made();
    if (m) URL.revokeObjectURL(m.url);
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

  const changed = <T,>(set: (v: T) => void) => (v: T) => {
    clearMade();
    set(v);
  };

  // The previews are three small draws at 160 pixels, cheap enough for the page.
  createEffect(() => {
    const img = image();
    if (!img) return setPreviews(null);
    const pad = padding();
    const bg = background();
    const m = mode();
    const plan = appIconPlan({ padding: pad, background: bg });
    const job = (path: string) => ({ ...plan.find((j) => j.path === path)!, size: PREVIEW });
    try {
      const url = (path: string, under: string | null) => (drawIcon(img.bitmap, m, { ...job(path), background: under }, domCanvas) as HTMLCanvasElement).toDataURL();
      setPreviews({
        adaptive: url('android/mipmap-xxxhdpi/ic_launcher_foreground.png', bg),
        maskable: url('web/icon-maskable-512.png', bg),
        ios: url('ios/AppIcon.appiconset/AppIcon-1024.png', bg),
      });
    } catch {
      setPreviews(null);
    }
  });

  async function make() {
    const img = image();
    if (!img) return;
    clearMade();
    setError('');
    setBusy(true);
    try {
      const plan = appIconPlan({ padding: padding(), background: background() });
      const icons = await renderJobs({ bitmap: img.bitmap, mode: mode(), jobs: plan });
      const enc = new TextEncoder();
      const files = [
        ...icons.map((i) => ({ path: i.path, bytes: i.bytes })),
        ...appIconTextFiles(background()).map((t) => ({ path: t.path, bytes: enc.encode(t.text) })),
      ].sort((a, b) => a.path.localeCompare(b.path));
      const zip = await zipItems(files.map((f) => ({ path: f.path, file: new Blob([f.bytes as BlobPart]) })));
      setMade({
        url: URL.createObjectURL(new Blob([zip as BlobPart], { type: 'application/zip' })),
        bytes: zip.length,
        files: files.map((f) => ({ path: f.path, bytes: f.bytes.length })),
      });
    } catch (err) {
      setError(err instanceof Error ? `The icons could not be made: ${err.message}` : 'The icons could not be made in this browser.');
    } finally {
      setBusy(false);
    }
  }

  const square = () => !image() || image()!.width === image()!.height;
  const small = () => !!image() && Math.min(image()!.width, image()!.height) < 1024;
  // The visible part of an adaptive layer is its centre 72 of 108 dp.
  const visible = 72 / 108;

  return (
    <main class="mx-auto max-w-3xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="app-icon-generator" preview={Preview}>
        {copy.heroNote}
      </ToolHero>

      <div class="mt-8 space-y-6">
        <ImagePicker
          id="app-icon-generator-file"
          label="Image"
          over={over()}
          onFile={(f) => void accept(f)}
          hint="A square PNG of 1024 pixels or more works best. It is drawn here and never uploaded."
        />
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
                  <p class="m-0 text-sm">This image is not square, and app icons are. Choose how to make it square.</p>
                  <SegmentedControl
                    aria-label="Make it square"
                    value={mode()}
                    onChange={changed(setMode)}
                    options={[
                      { value: 'pad', label: 'Pad it' },
                      { value: 'crop', label: 'Crop to the centre' },
                    ]}
                  />
                </div>
              </Show>
              <Show when={small()}>
                <p class="m-0 rounded border border-warning bg-warning-soft p-3 text-sm text-fg">
                  The image is smaller than 1024 pixels on its short side, so the App Store icon and other large sizes are enlarged and will look soft.
                </p>
              </Show>
              <div class="grid gap-4 sm:grid-cols-2">
                <RangeField id="app-icon-padding" label="Space around the picture" value={padding()} min={0} max={40} unit="%" onChange={changed(setPadding)} />
                <ColorField id="app-icon-bg" label="Background" value={background()} onChange={changed(setBackground)} />
              </div>
              <Show when={!parseHex(background())}>
                <p class="m-0 text-xs text-muted">Android colour files take hex only, so the adaptive icon background will be written as white. Pick a hex colour to keep it.</p>
              </Show>

              <Show when={previews()}>
                {(p) => (
                  <div>
                    <h2 class="m-0 mb-2 text-sm font-medium">How launchers cut it</h2>
                    <div class="flex flex-wrap items-start gap-6">
                      <figure class="m-0 space-y-1">
                        <img src={p().ios} width="88" height="88" alt="iOS icon" style={{ 'border-radius': '22.5%' }} />
                        <figcaption class="text-xs text-muted">iPhone</figcaption>
                      </figure>
                      <For each={[{ label: 'Android, circle', radius: '50%' }, { label: 'Android, squircle', radius: '30%' }]}>
                        {(shape) => (
                          <figure class="m-0 space-y-1">
                            <div class="relative overflow-hidden" style={{ width: '88px', height: '88px', 'border-radius': shape.radius }}>
                              <img src={p().adaptive} alt="" class="absolute" style={{ width: `${88 / visible}px`, height: `${88 / visible}px`, left: `${-(88 / visible - 88) / 2}px`, top: `${-(88 / visible - 88) / 2}px` }} />
                            </div>
                            <figcaption class="text-xs text-muted">{shape.label}</figcaption>
                          </figure>
                        )}
                      </For>
                      <figure class="m-0 space-y-1">
                        <div class="relative" style={{ width: '88px', height: '88px' }}>
                          <img src={p().adaptive} width="88" height="88" alt="Android adaptive layer with its safe zone" class="block" />
                          <div class="pointer-events-none absolute rounded-full border-2 border-dashed border-accent" style={{ inset: `${(88 * (1 - ADAPTIVE_SAFE)) / 2}px` }} />
                          <div class="pointer-events-none absolute border border-dashed border-muted" style={{ inset: `${(88 * (1 - visible)) / 2}px` }} />
                        </div>
                        <figcaption class="text-xs text-muted">Adaptive safe zone</figcaption>
                      </figure>
                      <figure class="m-0 space-y-1">
                        <div class="relative" style={{ width: '88px', height: '88px' }}>
                          <img src={p().maskable} width="88" height="88" alt="Maskable web icon with its safe zone" class="block" />
                          <div class="pointer-events-none absolute rounded-full border-2 border-dashed border-accent" style={{ inset: `${(88 * (1 - MASKABLE_SAFE)) / 2}px` }} />
                        </div>
                        <figcaption class="text-xs text-muted">Maskable safe zone</figcaption>
                      </figure>
                    </div>
                    <p class="m-0 mt-2 text-xs text-muted">
                      The dashed circle is the safe zone: anything outside it may be cut off by some launcher. The square on the adaptive layer is the part a launcher can show at most.
                    </p>
                  </div>
                )}
              </Show>

              <Button onClick={() => void make()} disabled={busy()}>
                {busy() ? 'Making…' : 'Make the icons'}
              </Button>
            </div>
          )}
        </Show>

        <Show when={made()}>
          {(m) => (
            <div class="space-y-4">
              <p class="m-0 rounded border border-success bg-success-soft p-3 text-sm text-fg" role="status">
                app-icons.zip is ready: {m().files.length} files in ios, android, google-play and web folders, {fileSize(m().bytes)}.
              </p>
              <a href={m().url} download="app-icons.zip" class="inline-flex min-h-11 items-center rounded bg-accent px-4 text-sm font-medium text-accent-fg no-underline">
                Download app-icons.zip
              </a>
              <ul class="m-0 max-h-80 list-none space-y-1 overflow-auto p-0 font-mono text-xs">
                <For each={m().files}>
                  {(f) => (
                    <li class="flex justify-between gap-4 border-b border-border py-1">
                      <span class="break-all">{f.path}</span>
                      <span class="shrink-0 text-muted">{fileSize(f.bytes)}</span>
                    </li>
                  )}
                </For>
              </ul>
            </div>
          )}
        </Show>
        <p class="m-0 text-xs text-muted">
          Making icons for a website rather than an app? The <a href="/favicon-generator" class="text-accent underline">Favicon Generator</a> adds favicon.ico, the manifest and the tags.
        </p>
      </div>
      <ToolContent route="app-icon-generator" copy={copy} />
    </main>
  );
}
