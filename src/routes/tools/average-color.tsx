import { createMemo, createSignal, For, onCleanup, Show } from 'solid-js';
import { Button } from '../../lib/zen';
import ToolHero from '../../components/ToolHero';
import ToolContent from '../tool-content';
import { ImagePicker, usePageDrop } from '../../components/ImagePicker';
import { useCopy } from '../../components/DesignControls';
import { Preview } from '../previews/average-color';
import { useSeo } from '../../lib/seo';
import { usePasteImages } from '../../lib/paste';
import { decodeImage } from '@core/image/canvas-codec';
import { averageColor, placeholderCss, quadrantColors } from '@core/color/average';
import { extractPalette, readableTextOn, samplePixels, toHex, toHslCss, toRgbCss, type Rgb, type Swatch } from '@core/color/palette';
import copy from '../../catalogue/average-color/copy';

/**
 * Average Color Finder (English only; see src/catalogue).
 *
 * The image is drawn at most SAMPLE_SIDE pixels long and averaged there: an
 * average survives shrinking, and it keeps the work bounded on the main
 * thread. Swatch colours are the user's data, so they are inline styles.
 */
const SAMPLE_SIDE = 256;

interface Result {
  name: string;
  width: number;
  height: number;
  avg: Rgb;
  quads: Rgb[];
  palette: Swatch[];
  url: string;
}

export default function Tool() {
  useSeo('average-color', copy);
  const [result, setResult] = createSignal<Result | null>(null);
  const [error, setError] = createSignal('');
  const [busy, setBusy] = createSignal(false);
  const { copied, copy: copyText } = useCopy();

  onCleanup(() => { const r = result(); if (r) URL.revokeObjectURL(r.url); });
  const over = usePageDrop((files) => void accept(files[0]!));
  usePasteImages((files) => void accept(files[0]!));

  async function accept(f: File) {
    setError('');
    setBusy(true);
    try {
      const img = await decodeImage(f);
      const scale = Math.min(1, SAMPLE_SIDE / Math.max(img.width, img.height));
      const w = Math.max(1, Math.round(img.width * scale)), h = Math.max(1, Math.round(img.height * scale));
      const c = document.createElement('canvas');
      c.width = w; c.height = h;
      const ctx = c.getContext('2d', { willReadFrequently: true });
      if (!ctx) throw new Error('no context');
      ctx.drawImage(img.bitmap, 0, 0, w, h);
      const data = ctx.getImageData(0, 0, w, h).data;
      c.width = c.height = 0;
      const { width, height } = img;
      img.close();
      const avg = averageColor({ width: w, height: h, data });
      if (!avg) { setError('This image is completely transparent, so it has no colour to average.'); return; }
      const old = result();
      if (old) URL.revokeObjectURL(old.url);
      setResult({ name: f.name, width, height, avg, quads: quadrantColors({ width: w, height: h, data })!, palette: extractPalette(samplePixels(data, w, h), 6), url: URL.createObjectURL(f) });
    } catch {
      setError('This file could not be read as an image. Try a JPEG, PNG, WebP, GIF or HEIC file.');
    } finally {
      setBusy(false);
    }
  }

  const css = createMemo(() => { const r = result(); return r ? placeholderCss(r.avg, r.quads) : ''; });
  const placeholderStyle = createMemo(() => {
    const line = css().split('\n')[1] ?? '';
    return line.replace(/^background: /, '').replace(/;$/, '');
  });

  return (
    <main class="mx-auto max-w-3xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="average-color" preview={Preview}>
        {copy.heroNote}
      </ToolHero>
      <div class="mt-8 space-y-6">
        <ImagePicker id="average-file" label="Your image" onFile={(f) => void accept(f)} over={over()} hint="Or paste or drop an image anywhere on the page. It is read on this device and never uploaded." />
        <Show when={error()}>
          <p role="alert" class="rounded border border-danger bg-danger-soft p-3 text-sm text-fg">{error()}</p>
        </Show>
        <Show when={busy()}>
          <p class="text-sm text-muted">Reading the image…</p>
        </Show>
        <Show when={result()}>
          {(r) => {
            const hex = () => toHex(r().avg);
            return (
              <div class="space-y-6">
                <div class="grid gap-4 sm:grid-cols-[10rem_1fr]">
                  <img src={r().url} alt={r().name} class="block max-h-40 w-full rounded border border-border object-contain" />
                  <div>
                    <h2 class="mb-2 text-sm font-medium">Average colour</h2>
                    <div data-testid="average-swatch" class="flex min-h-24 items-center justify-center rounded border border-border text-xl font-semibold" style={{ background: hex(), color: toHex(readableTextOn(r().avg)) }}>
                      {hex()}
                    </div>
                    <div class="mt-2 flex flex-wrap gap-2">
                      <For each={[hex(), toRgbCss(r().avg), toHslCss(r().avg)]}>
                        {(v) => (
                          <Button variant="outline" size="sm" onClick={() => void copyText(v, v)}>
                            <span class="font-mono text-xs">{copied() === v ? 'Copied' : v}</span>
                          </Button>
                        )}
                      </For>
                    </div>
                  </div>
                </div>
                <div>
                  <h2 class="mb-2 text-sm font-medium">Colours it is mostly made of</h2>
                  <ul class="m-0 grid list-none grid-cols-2 gap-2 p-0 sm:grid-cols-3" data-testid="average-palette">
                    <For each={r().palette}>
                      {(s) => (
                        <li>
                          <button type="button" onClick={() => void copyText(s.hex, s.hex)} class="w-full cursor-pointer rounded border border-border p-3 text-start" style={{ background: s.hex, color: toHex(readableTextOn(s.rgb)) }}>
                            <span class="block font-mono text-xs">{copied() === s.hex ? 'Copied' : s.hex}</span>
                            <span class="block text-xs">{Math.round(s.share * 100)}% of the image</span>
                          </button>
                        </li>
                      )}
                    </For>
                  </ul>
                  <p class="mt-2 text-xs text-muted">The average of a colourful picture is often a muted brown or grey, because averaging mixes everything together. These are real colours from the picture, largest share first. Click one to copy it.</p>
                </div>
                <div>
                  <h2 class="mb-2 text-sm font-medium">Loading placeholder</h2>
                  <div class="grid gap-4 sm:grid-cols-[10rem_1fr]">
                    <div aria-label="Placeholder preview" role="img" class="w-full rounded border border-border" style={{ background: placeholderStyle(), 'aspect-ratio': `${r().width} / ${r().height}`, 'max-height': '10rem' }} />
                    <div>
                      <label class="mb-1 block text-sm" for="average-css">CSS to show while the image loads</label>
                      <textarea id="average-css" readonly rows={4} value={css()} class="box-border w-full rounded border border-border bg-surface p-3 font-mono text-xs text-fg" />
                      <Button variant="outline" size="sm" onClick={() => void copyText('css', css())}>{copied() === 'css' ? 'Copied' : 'Copy CSS'}</Button>
                    </div>
                  </div>
                </div>
              </div>
            );
          }}
        </Show>
      </div>
      <ToolContent route="average-color" copy={copy} />
    </main>
  );
}
