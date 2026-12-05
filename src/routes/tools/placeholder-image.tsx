import { createEffect, createSignal, on, onCleanup, Show } from 'solid-js';
import { Button, SegmentedControl } from '../../lib/zen';
import ToolHero from '../../components/ToolHero';
import { ColorField, FieldLabel, GhostButton, NumberField, SelectField, TextField, download, useCopy } from '../../components/DesignControls';
import { Preview } from '../previews/placeholder-image';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import {
  PLACEHOLDER_FORMATS,
  PLACEHOLDER_PRESETS,
  checkPlaceholderSize,
  paintPlaceholder,
  placeholderLabel,
  placeholderName,
  placeholderSvg,
  type PlaceholderFormat,
  type PlaceholderRequest,
  type PlaceholderSpec,
} from '@core/design/placeholder';
import { svgDataUri } from '@core/design/svg-uri';
import { runOnce, workerOrNull } from '@core/workers/once';
import { fileSize } from '@core/image/view/zoom';
import copy from '../../catalogue/placeholder-image/copy';

/** A data URI longer than this is too long to paste into code or CSS with any sense. */
const MAX_URI = 2_000_000;

const PRESET_OPTIONS = [{ value: '', label: 'My own size' }, ...PLACEHOLDER_PRESETS.map((p) => ({ value: `${p.w}x${p.h}`, label: p.label }))];

/** Paint on this page, where the browser has no OffscreenCanvas. */
function paintHere(r: PlaceholderRequest): Promise<Blob> {
  const canvas = document.createElement('canvas');
  canvas.width = r.spec.w;
  canvas.height = r.spec.h;
  const ctx = canvas.getContext('2d');
  if (!ctx) return Promise.reject(new Error('This browser could not make a drawing surface that large.'));
  paintPlaceholder(ctx, r.spec);
  return new Promise((resolve, reject) => canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('This browser cannot save that format.'))), r.type, 0.92));
}

function encode(r: PlaceholderRequest, signal: AbortSignal): Promise<Blob> {
  const make = typeof OffscreenCanvas === 'undefined' ? null : workerOrNull(() => new Worker(new URL('../../core/design/placeholder.worker.ts', import.meta.url), { type: 'module' }));
  return runOnce<PlaceholderRequest, Blob>(make, r, { signal, fallback: paintHere });
}

const dataUrlOf = (blob: Blob) =>
  new Promise<string>((resolve, reject) => {
    const fr = new FileReader();
    fr.onload = () => resolve(String(fr.result));
    fr.onerror = () => reject(new Error('The image could not be read back.'));
    fr.readAsDataURL(blob);
  });

/** Placeholder Image Generator (English only; see src/catalogue). */
export default function Tool() {
  useSeo('placeholder-image', copy);
  const [w, setW] = createSignal(640);
  const [h, setH] = createSignal(480);
  const [format, setFormat] = createSignal<PlaceholderFormat>('image/png');
  const [background, setBackground] = createSignal('#cccccc');
  const [color, setColor] = createSignal('#333333');
  const [text, setText] = createSignal('');
  const [encoded, setEncoded] = createSignal<{ key: string; blob: Blob; uri: string } | null>(null);
  const [error, setError] = createSignal('');
  const { copied, copy: copyText } = useCopy();

  const spec = (): PlaceholderSpec => ({ w: w(), h: h(), background: background(), color: color(), text: text() });
  const fmt = () => PLACEHOLDER_FORMATS.find((f) => f.value === format())!;
  const name = () => placeholderName(w(), h(), fmt().ext);
  const sizeError = () => checkPlaceholderSize(w(), h());
  const svg = () => placeholderSvg(spec());
  const key = () => JSON.stringify([spec(), format()]);
  const preset = () => (PLACEHOLDER_PRESETS.some((p) => p.w === w() && p.h === h()) ? `${w()}x${h()}` : '');
  const current = () => (encoded()?.key === key() ? encoded() : null);

  let abort: AbortController | null = null;
  onCleanup(() => abort?.abort());

  async function raster(): Promise<{ key: string; blob: Blob; uri: string } | null> {
    if (format() === 'image/svg+xml' || sizeError()) return null;
    const have = current();
    if (have) return have;
    abort?.abort();
    const mine = new AbortController();
    abort = mine;
    const k = key();
    const blob = await encode({ spec: spec(), type: format() as PlaceholderRequest['type'] }, mine.signal);
    // A browser that cannot write WebP quietly writes PNG instead; say so rather than mislabel it.
    if (blob.type && blob.type !== format()) throw new Error(`This browser cannot save ${fmt().label}. Choose PNG or JPEG.`);
    const out = { key: k, blob, uri: blob.size * 1.4 > MAX_URI ? '' : await dataUrlOf(blob) };
    if (key() === k) setEncoded(out);
    return out;
  }

  // Settle for a moment before painting, so typing a width does not paint every keystroke.
  let timer: ReturnType<typeof setTimeout> | undefined;
  createEffect(
    on(key, () => {
      clearTimeout(timer);
      setError('');
      timer = setTimeout(() => {
        raster().catch((err) => {
          if (!(err instanceof Error && err.message === 'Cancelled')) setError(err instanceof Error ? err.message : 'The image could not be made.');
        });
      }, 250);
    }),
  );
  onCleanup(() => clearTimeout(timer));

  async function save() {
    if (sizeError()) return;
    setError('');
    if (format() === 'image/svg+xml') return download(svg(), name(), 'image/svg+xml');
    try {
      const r = await raster();
      if (r) download(r.blob, name(), format());
    } catch (err) {
      if (!(err instanceof Error && err.message === 'Cancelled')) setError(err instanceof Error ? err.message : 'The image could not be made.');
    }
  }

  const uri = () => (format() === 'image/svg+xml' ? svgDataUri(svg()) : (current()?.uri ?? ''));
  const bytes = () => (format() === 'image/svg+xml' ? new Blob([svg()]).size : current()?.blob.size);

  return (
    <main class="mx-auto max-w-5xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="placeholder-image" preview={Preview}>
        {copy.heroNote}
      </ToolHero>
      <div class="mt-8 grid grid-cols-[minmax(0,1fr)] gap-6 md:grid-cols-[minmax(0,20rem)_minmax(0,1fr)]">
        <div class="space-y-4 rounded border border-border bg-surface p-4">
          <SelectField
            id="placeholder-preset"
            label="Size preset"
            value={preset()}
            options={PRESET_OPTIONS}
            onChange={(v) => {
              const p = PLACEHOLDER_PRESETS.find((x) => `${x.w}x${x.h}` === v);
              if (p) {
                setW(p.w);
                setH(p.h);
              }
            }}
          />
          <div class="grid grid-cols-2 gap-3">
            <NumberField id="placeholder-width" label="Width" value={w()} min={1} step={1} unit="px" onChange={setW} />
            <NumberField id="placeholder-height" label="Height" value={h()} min={1} step={1} unit="px" onChange={setH} />
          </div>
          <GhostButton
            onClick={() => {
              const a = w();
              setW(h());
              setH(a);
            }}
          >
            Swap width and height
          </GhostButton>
          <SegmentedControl aria-label="Format" value={format()} onChange={setFormat} options={PLACEHOLDER_FORMATS.map((f) => ({ value: f.value, label: f.label }))} />
          <ColorField id="placeholder-bg" label="Background" value={background()} onChange={setBackground} />
          <ColorField id="placeholder-colour" label="Text colour" value={color()} onChange={setColor} />
          <TextField id="placeholder-text" label="Label" value={text()} onInput={setText} placeholder={`${w()} × ${h()}`} />
        </div>

        <div class="min-w-0 space-y-4 md:sticky md:top-4 md:self-start">
          <Show
            when={!sizeError()}
            fallback={
              <p class="rounded border border-danger bg-danger-soft p-3 text-sm text-fg" role="alert">
                {sizeError()}
              </p>
            }
          >
            <img src={svgDataUri(svg())} alt={`Placeholder, ${placeholderLabel(spec())}`} class="block h-auto max-h-[28rem] max-w-full rounded border border-border" />
            <p class="m-0 text-sm" role="status">
              {w()} × {h()} {fmt().label}
              <Show when={bytes() !== undefined}> · {fileSize(bytes()!)}</Show>
            </p>
          </Show>
          <Show when={error()}>
            <p class="rounded border border-danger bg-danger-soft p-3 text-sm text-fg" role="alert">
              {error()}
            </p>
          </Show>
          <Button onClick={() => void save()} disabled={!!sizeError()}>
            Download {name()}
          </Button>
          <div>
            <FieldLabel for="placeholder-uri" hint={format() === 'image/svg+xml' ? 'The smallest, and sharp at any size' : undefined}>
              Data URI
            </FieldLabel>
            <textarea
              id="placeholder-uri"
              readOnly
              value={uri()}
              rows={4}
              spellcheck={false}
              placeholder={current() && !current()!.uri ? 'Too large for a data URI. Download the file instead.' : 'Painting…'}
              class="box-border w-full rounded border border-border bg-surface p-3 font-mono text-xs text-fg"
            />
            <div class="mt-2">
              <GhostButton onClick={() => void copyText('uri', uri())} disabled={!uri()}>
                {copied() === 'uri' ? 'Copied' : 'Copy the data URI'}
              </GhostButton>
            </div>
          </div>
          <p class="m-0 text-xs text-muted">Drawn on this device in its own system font. Nothing is uploaded.</p>
        </div>
      </div>
      <ToolContent route="placeholder-image" copy={copy} />
    </main>
  );
}
