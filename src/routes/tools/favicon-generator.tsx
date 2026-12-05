import { createSignal, onCleanup, Show } from 'solid-js';
import { Button, SegmentedControl } from '../../lib/zen';
import ToolHero from '../../components/ToolHero';
import { CheckField, ColorField } from '../../components/DesignControls';
import { ImagePicker, usePageDrop } from '../../components/ImagePicker';
import { FaviconResult, ManifestFields, makeFaviconSet, rasterizeSvg, revokeSet, type FaviconSet } from '../../components/FaviconKit';
import { Preview } from '../previews/favicon-generator';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { usePasteImages } from '../../lib/paste';
import { decodeImage, type DecodedImage } from '@core/image/canvas-codec';
import type { SquareMode } from '@core/image/ico/ico';
import type { ManifestInfo } from '@core/image/favicon/favicon';
import copy from '../../catalogue/favicon-generator/copy';

/** SVG text is read as text: it is passed through as favicon.svg as well as painted. */
const isSvg = (f: File) => f.type === 'image/svg+xml' || /\.svg$/i.test(f.name);

/** Favicon Generator (English only; see src/catalogue). The ICO is written by core/image/ico, the set by core/image/favicon. */
export default function Tool() {
  useSeo('favicon-generator', copy);
  const [image, setImage] = createSignal<DecodedImage | null>(null);
  const [svg, setSvg] = createSignal<string | undefined>(undefined);
  const [name, setName] = createSignal('');
  const [mode, setMode] = createSignal<SquareMode>('pad');
  const [fill, setFill] = createSignal(false);
  const [fillColor, setFillColor] = createSignal('#ffffff');
  const [site, setSite] = createSignal<ManifestInfo>({ name: 'My site', shortName: 'Site', themeColor: '#ffffff', backgroundColor: '#ffffff', base: '/' });
  const [made, setMade] = createSignal<FaviconSet | null>(null);
  const [error, setError] = createSignal('');
  const [busy, setBusy] = createSignal(false);

  const clearMade = () => {
    revokeSet(made());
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
      let text: string | undefined;
      let decoded: DecodedImage;
      if (isSvg(file)) {
        text = await file.text();
        decoded = await rasterizeSvg(text);
      } else {
        decoded = await decodeImage(file);
      }
      image()?.close();
      setName(file.name);
      setSvg(text);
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

  async function make() {
    const img = image();
    if (!img) return;
    clearMade();
    setError('');
    setBusy(true);
    try {
      setMade(await makeFaviconSet({ bitmap: img.bitmap, mode: mode(), fill: fill() ? fillColor() : null, manifest: site(), svg: svg() }));
    } catch (err) {
      setError(err instanceof Error ? `The favicons could not be made: ${err.message}` : 'The favicons could not be made in this browser.');
    } finally {
      setBusy(false);
    }
  }

  const square = () => !image() || image()!.width === image()!.height;
  const small = () => !!image() && !svg() && Math.min(image()!.width, image()!.height) < 512;

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="favicon-generator" preview={Preview}>
        {copy.heroNote}
      </ToolHero>

      <div class="mt-8 space-y-6">
        <ImagePicker
          id="favicon-generator-file"
          label="Image"
          over={over()}
          onFile={(f) => void accept(f)}
          hint="PNG, JPEG or SVG. A square of 512 pixels or more, or any SVG, gives the sharpest set. It is drawn here and never uploaded."
        />
        <p class="m-0 text-xs text-muted">
          Only need a favicon.ico? <a href="/image-to-ico" class="text-accent underline">Image to ICO</a> makes just that, with a choice of sizes. No picture yet?{' '}
          <a href="/text-favicon" class="text-accent underline">Make one from a letter or an emoji</a>.
        </p>
        <Show when={error()}>
          <p class="rounded border border-danger bg-danger-soft p-3 text-sm text-fg" role="alert">{error()}</p>
        </Show>

        <Show when={image()}>
          {(img) => (
            <div class="space-y-5">
              <p class="m-0 text-xs text-muted">
                {name()} · {svg() ? 'SVG, also included as favicon.svg' : `${img().width} × ${img().height} px`}
              </p>
              <Show when={!square()}>
                <div class="space-y-2">
                  <p class="m-0 text-sm">This image is not square, and icons are. Choose how to make it square.</p>
                  <SegmentedControl
                    aria-label="Make it square"
                    value={mode()}
                    onChange={changed(setMode)}
                    options={[
                      { value: 'pad', label: 'Pad with transparency' },
                      { value: 'crop', label: 'Crop to the centre' },
                    ]}
                  />
                </div>
              </Show>
              <Show when={small()}>
                <p class="m-0 rounded border border-warning bg-warning-soft p-3 text-sm text-fg">
                  The image is smaller than 512 pixels on its short side, so the 180, 192 and 512 pixel icons are enlarged and will look soft.
                </p>
              </Show>
              <CheckField id="favicon-generator-fill" label="Fill transparent areas with a colour" checked={fill()} onChange={changed(setFill)} />
              <Show when={fill()}>
                <ColorField id="favicon-generator-fill-colour" label="Fill colour" value={fillColor()} onChange={changed(setFillColor)} />
              </Show>
              <ManifestFields id="favicon-generator" value={site()} onChange={changed(setSite)} />
              <Button onClick={() => void make()} disabled={busy()}>
                {busy() ? 'Making…' : 'Make the favicons'}
              </Button>
            </div>
          )}
        </Show>

        <Show when={made()}>{(m) => <FaviconResult set={m()} siteName={site().name} />}</Show>
      </div>
      <ToolContent route="favicon-generator" copy={copy} />
    </main>
  );
}
