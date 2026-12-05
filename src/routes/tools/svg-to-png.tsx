import { createSignal, For, onCleanup, onMount, Show } from 'solid-js';
import ToolHero from '../../components/ToolHero';
import { CheckField, ColorField, download, NumberField, SelectField } from '../../components/DesignControls';
import { Button } from '../../lib/zen';
import SvgSource, { baseName, runSvg, SvgBackdrop, svgImageUrl } from '../../components/SvgSource';
import { blobOf } from '../../components/ImagePicker';
import { Preview } from '../previews/svg-to-png';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { formatBytes } from '@core/files/sizes';
import { outputSize, MAX_SIDE, type Size, type SizeChoice } from '@core/svg/size';
import copy from '../../catalogue/svg-to-png/copy';
import type { AnyToolKey, RouteKey } from '../../i18n/routes';

const KEY: string = 'svg-to-png';
const DEFAULT_SIZE = { width: 300, height: 150 };

type Format = 'png' | 'jpeg' | 'webp';
const FORMATS: { value: Format; label: string; mime: string; ext: string }[] = [
  { value: 'png', label: 'PNG (keeps transparency)', mime: 'image/png', ext: 'png' },
  { value: 'jpeg', label: 'JPEG (no transparency)', mime: 'image/jpeg', ext: 'jpg' },
  { value: 'webp', label: 'WebP (keeps transparency)', mime: 'image/webp', ext: 'webp' },
];

type SizeMode = '1' | '2' | '4' | 'width';
const SIZE_MODES: { value: SizeMode; label: string }[] = [
  { value: '1', label: '1×' },
  { value: '2', label: '2×' },
  { value: '4', label: '4×' },
  { value: 'width', label: 'Exact width' },
];

interface Made {
  blob: Blob;
  url: string;
  name: string;
  size: Size;
}

/**
 * SVG to PNG (English only; see src/catalogue). The worker writes the target
 * size into the SVG itself (core/svg/size.sizedSvg), so every engine draws it
 * as vectors at that size rather than scaling up a small bitmap. The drawing
 * is an image of a blob: URL, which runs no script and loads nothing external.
 */
export default function Tool() {
  useSeo(KEY as RouteKey, copy);
  const [source, setSource] = createSignal<{ name: string; text: string; size: Size | null } | null>(null);
  const [mode, setMode] = createSignal<SizeMode>('2');
  const [width, setWidth] = createSignal(1024);
  const [format, setFormat] = createSignal<Format>('png');
  const [transparent, setTransparent] = createSignal(true);
  const [background, setBackground] = createSignal('#ffffff');
  const [made, setMade] = createSignal<Made | null>(null);
  const [error, setError] = createSignal('');
  const [busy, setBusy] = createSignal(false);
  const [webp, setWebp] = createSignal(true);
  let run = 0;

  onMount(() => {
    const c = document.createElement('canvas');
    c.width = c.height = 1;
    // Safari before 17 writes PNG when asked for WebP and says nothing.
    setWebp(c.toDataURL('image/webp').startsWith('data:image/webp'));
  });
  const release = () => {
    const m = made();
    if (m) URL.revokeObjectURL(m.url);
  };
  onCleanup(release);

  const choice = (): SizeChoice => (mode() === 'width' ? { kind: 'width', width: Math.max(1, width()) } : { kind: 'scale', scale: Number(mode()) });
  const target = () => outputSize(source()?.size ?? DEFAULT_SIZE, choice());
  const fmt = () => FORMATS.find((f) => f.value === format())!;
  const opaque = () => format() === 'jpeg' || !transparent();

  async function load(text: string, name: string) {
    setError('');
    setBusy(true);
    try {
      const info = await runSvg({ op: 'inspect', text });
      setSource({ name, text, size: info.size });
      if (info.size) setWidth(Math.round(info.size.width * 2));
      await render();
    } catch (e) {
      setBusy(false);
      setError(`This file cannot be converted: ${e instanceof Error ? e.message : String(e)}`);
    }
  }

  async function render() {
    const s = source();
    if (!s) return;
    const mine = ++run;
    setBusy(true);
    setError('');
    const t = target();
    let url = '';
    try {
      const sized = await runSvg({ op: 'size', text: s.text, width: t.width, height: t.height });
      url = svgImageUrl(sized);
      const img = new Image();
      img.src = url;
      await img.decode();
      const canvas = document.createElement('canvas');
      canvas.width = t.width;
      canvas.height = t.height;
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('This browser could not make a drawing surface that large.');
      if (opaque()) {
        ctx.fillStyle = background();
        ctx.fillRect(0, 0, t.width, t.height);
      }
      ctx.drawImage(img, 0, 0, t.width, t.height);
      const blob = await blobOf(canvas, fmt().mime, format() === 'png' ? undefined : 0.92);
      if (mine !== run) return;
      release();
      setMade({ blob, url: URL.createObjectURL(blob), name: `${baseName(s.name)}.${fmt().ext}`, size: { width: t.width, height: t.height } });
    } catch (e) {
      if (mine !== run) return;
      const msg = e instanceof Error ? e.message : String(e);
      setError(
        /secur|taint/i.test(msg)
          ? 'This browser will not export a picture drawn from this SVG (some engines refuse when it holds embedded HTML).'
          : `The SVG could not be drawn: ${msg}`,
      );
    } finally {
      if (url) URL.revokeObjectURL(url);
      if (mine === run) setBusy(false);
    }
  }

  const change = <T,>(set: (v: T) => void) => (v: T) => {
    set(v);
    void render();
  };

  return (
    <main class="mx-auto max-w-3xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool={KEY as AnyToolKey} preview={Preview}>
        {copy.heroNote}
      </ToolHero>

      <div class="mt-8 space-y-6">
        <SvgSource id="svg-png-file" onText={(t, n) => void load(t, n)} busy={busy()} />

        <div class="grid gap-6 sm:grid-cols-2">
          <fieldset class="m-0 min-w-0 space-y-3 border-0 p-0">
            <legend class="mb-2 p-0 text-sm font-bold">Size</legend>
            <div role="radiogroup" aria-label="Size" class="inline-flex overflow-hidden rounded border border-border">
              <For each={SIZE_MODES}>
                {(m) => (
                  <button
                    type="button"
                    role="radio"
                    aria-checked={mode() === m.value}
                    onClick={() => change(setMode)(m.value)}
                    class={`min-h-11 border-0 px-3 text-sm ${mode() === m.value ? 'bg-accent text-accent-fg' : 'bg-bg text-fg'}`}
                  >
                    {m.label}
                  </button>
                )}
              </For>
            </div>
            <Show when={mode() === 'width'}>
              <NumberField id="svg-png-width" label="Width in pixels" value={width()} min={1} step={1} unit="px" onChange={change(setWidth)} />
            </Show>
            <p class="m-0 text-sm text-fg" aria-live="polite">
              Output: <span class="font-mono">{target().width} × {target().height} px</span>
            </p>
            <Show when={target().capped}>
              <p class="m-0 text-xs text-muted">Capped at {MAX_SIDE} px on the longest side, past which some browsers draw nothing.</p>
            </Show>
            <Show when={source() && !source()!.size}>
              <p class="m-0 text-xs text-muted">This SVG sets no size of its own, so 1× means the 300 × 150 px a browser gives it.</p>
            </Show>
          </fieldset>

          <fieldset class="m-0 min-w-0 space-y-3 border-0 p-0">
            <legend class="mb-2 p-0 text-sm font-bold">Format and background</legend>
            <SelectField
              id="svg-png-format"
              label="Format"
              value={format()}
              options={FORMATS.filter((f) => f.value !== 'webp' || webp())}
              onChange={change(setFormat)}
            />
            <Show when={format() !== 'jpeg'}>
              <CheckField id="svg-png-transparent" label="Transparent background" checked={transparent()} onChange={change(setTransparent)} />
            </Show>
            <Show when={opaque()}>
              <ColorField id="svg-png-bg" label="Background colour" value={background()} onChange={change(setBackground)} />
            </Show>
          </fieldset>
        </div>

        <Show when={busy()}>
          <p class="m-0 text-sm text-muted" role="status">Drawing…</p>
        </Show>
        <Show when={error()}>
          <p class="m-0 rounded border border-danger bg-danger-soft p-3 text-sm text-fg" role="alert">{error()}</p>
        </Show>

        <Show when={made()}>
          {(m) => (
            <section class="space-y-3" aria-label="The converted image">
              <SvgBackdrop backdrop="checker" class="flex max-h-[60vh] justify-center overflow-auto p-4">
                <img src={m().url} alt={`${m().name}, ${m().size.width} by ${m().size.height} pixels`} class="block h-auto max-w-full" />
              </SvgBackdrop>
              <p class="m-0 text-sm text-muted">
                {m().name} · {m().size.width} × {m().size.height} px · {formatBytes(m().blob.size)}
              </p>
              <Button onClick={() => download(m().blob, m().name)}>Download {fmt().ext.toUpperCase()}</Button>
            </section>
          )}
        </Show>
      </div>
      <ToolContent route={KEY as AnyToolKey} copy={copy} />
    </main>
  );
}
