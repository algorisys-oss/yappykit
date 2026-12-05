import { createSignal, For, onCleanup, Show } from 'solid-js';
import { Button, SegmentedControl } from '../../lib/zen';
import ToolHero from '../../components/ToolHero';
import { CheckField, ColorField, SelectField, TextField } from '../../components/DesignControls';
import { FaviconResult, ManifestFields, makeFaviconSet, rasterizeSvg, revokeSet, type FaviconSet } from '../../components/FaviconKit';
import { Preview } from '../previews/text-favicon';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { TEXT_ICON_FONTS, iconText, textIconSvg, type TextIconFont, type TextIconShape } from '@core/image/favicon/text-icon';
import type { ManifestInfo } from '@core/image/favicon/favicon';
import { svgDataUri } from '@core/design/svg-uri';
import copy from '../../catalogue/text-favicon/copy';

const SHAPES: ReadonlyArray<{ value: TextIconShape; label: string }> = [
  { value: 'square', label: 'Square' },
  { value: 'rounded', label: 'Rounded' },
  { value: 'circle', label: 'Circle' },
];

/** Text Favicon (English only; see src/catalogue). The SVG comes from core/image/favicon/text-icon; the set is packed as in the favicon generator. */
export default function Tool() {
  useSeo('text-favicon', copy);
  const [text, setText] = createSignal('A');
  const [shape, setShape] = createSignal<TextIconShape>('rounded');
  const [background, setBackground] = createSignal('#1b1f3b');
  const [clear, setClear] = createSignal(false);
  const [color, setColor] = createSignal('#ffffff');
  const [font, setFont] = createSignal<TextIconFont>('sans');
  const [bold, setBold] = createSignal(true);
  const [site, setSite] = createSignal<ManifestInfo>({ name: 'My site', shortName: 'Site', themeColor: '#1b1f3b', backgroundColor: '#ffffff', base: '/' });
  const [made, setMade] = createSignal<FaviconSet | null>(null);
  const [error, setError] = createSignal('');
  const [busy, setBusy] = createSignal(false);

  const clearMade = () => {
    revokeSet(made());
    setMade(null);
  };
  onCleanup(clearMade);
  const changed = <T,>(set: (v: T) => void) => (v: T) => {
    clearMade();
    set(v);
  };

  const svg = () => textIconSvg({ text: text(), shape: shape(), background: clear() ? 'transparent' : background(), color: color(), font: font(), bold: bold() });
  const uri = () => svgDataUri(svg());
  const empty = () => iconText(text()) === '';
  const cut = () => iconText(text()) !== text().trim();

  async function make() {
    if (empty()) return;
    clearMade();
    setError('');
    setBusy(true);
    const s = svg();
    try {
      const img = await rasterizeSvg(s, 1024);
      try {
        setMade(await makeFaviconSet({ bitmap: img.bitmap, mode: 'pad', fill: null, manifest: site(), svg: s, touchFill: clear() ? undefined : background() }));
      } finally {
        img.close();
      }
    } catch (err) {
      setError(err instanceof Error ? `The favicons could not be made: ${err.message}` : 'The favicons could not be made in this browser.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <main class="mx-auto max-w-3xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="text-favicon" preview={Preview}>
        {copy.heroNote}
      </ToolHero>

      <div class="mt-8 space-y-6">
        <div class="grid grid-cols-[minmax(0,1fr)] gap-6 md:grid-cols-[minmax(0,1fr)_minmax(0,14rem)]">
          <div class="space-y-4 rounded border border-border bg-surface p-4">
            <TextField id="text-favicon-text" label="Text" value={text()} onInput={changed(setText)} placeholder="A, YK or an emoji" />
            <Show when={cut()}>
              <p class="m-0 text-xs text-muted">An icon holds up to three characters, so only “{iconText(text())}” is used.</p>
            </Show>
            <SegmentedControl aria-label="Shape" value={shape()} onChange={changed(setShape)} options={SHAPES} />
            <CheckField id="text-favicon-clear" label="Transparent background" checked={clear()} onChange={changed(setClear)} />
            <Show when={!clear()}>
              <ColorField id="text-favicon-bg" label="Background" value={background()} onChange={changed(setBackground)} />
            </Show>
            <ColorField id="text-favicon-colour" label="Text colour" value={color()} onChange={changed(setColor)} />
            <SelectField id="text-favicon-font" label="Font" value={font()} options={TEXT_ICON_FONTS} onChange={changed(setFont)} />
            <CheckField id="text-favicon-bold" label="Bold" checked={bold()} onChange={changed(setBold)} />
          </div>
          <div class="space-y-3">
            <h2 class="m-0 text-sm font-medium">Preview</h2>
            <img src={uri()} width="128" height="128" alt={`Icon showing ${iconText(text()) || 'nothing'}`} class="block rounded border border-border" />
            <div class="flex items-end gap-3">
              <For each={[48, 32, 16]}>
                {(s) => (
                  <figure class="m-0 flex flex-col items-center gap-1">
                    <img src={uri()} width={s} height={s} alt="" />
                    <figcaption class="text-xs text-muted">{s} px</figcaption>
                  </figure>
                )}
              </For>
            </div>
            <p class="m-0 text-xs text-muted">Drawn in this device’s own fonts. Other devices may show the SVG in a slightly different font; the PNGs and the ICO look the same everywhere.</p>
          </div>
        </div>

        <ManifestFields id="text-favicon" value={site()} onChange={changed(setSite)} />
        <Show when={error()}>
          <p class="rounded border border-danger bg-danger-soft p-3 text-sm text-fg" role="alert">{error()}</p>
        </Show>
        <Show when={empty()}>
          <p class="m-0 text-sm text-muted">Type a letter, initials or an emoji to make an icon.</p>
        </Show>
        <Button onClick={() => void make()} disabled={busy() || empty()}>
          {busy() ? 'Making…' : 'Make the favicons'}
        </Button>
        <p class="m-0 text-xs text-muted">
          Have a logo already? The <a href="/favicon-generator" class="text-accent underline">Favicon Generator</a> makes the same set from a picture.
        </p>

        <Show when={made()}>{(m) => <FaviconResult set={m()} siteName={site().name} />}</Show>
      </div>
      <ToolContent route="text-favicon" copy={copy} />
    </main>
  );
}
