import { createEffect, createSignal, Index, Match, on, onCleanup, Show, Switch } from 'solid-js';
import { Button, SegmentedControl } from '../../lib/zen';
import ToolHero from '../../components/ToolHero';
import { ColorField, ControlGroup, GhostButton, ItemCard, NumberField, RangeField, SelectField, download } from '../../components/DesignControls';
import { Preview } from '../previews/background-generator';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import type { GradientSpec, MeshPoint, Stop } from '@core/css/gradient';
import { WALLPAPER_SIZES, checkSize, paintWallpaper, previewSize, type WallpaperRequest } from '@core/css/wallpaper';
import { runOnce, workerOrNull } from '@core/workers/once';
import { randomBelow } from '@core/generate/random';
import copy from '../../catalogue/background-generator/copy';

type Kind = 'linear' | 'radial' | 'mesh';
type SizeKey = (typeof WALLPAPER_SIZES)[number]['value'] | 'custom';

const SIZE_OPTIONS: ReadonlyArray<{ value: SizeKey; label: string }> = [
  ...WALLPAPER_SIZES.map((s) => ({ value: s.value as SizeKey, label: s.label })),
  { value: 'custom', label: 'My own size' },
];

const PREVIEW_MAX = 640;

/** Paint on this page: the preview, and the whole job where the browser has no OffscreenCanvas. */
function paintHere(r: WallpaperRequest): Promise<Blob> {
  const canvas = document.createElement('canvas');
  canvas.width = r.w;
  canvas.height = r.h;
  const ctx = canvas.getContext('2d');
  if (!ctx) return Promise.reject(new Error('This browser could not make a drawing surface that large.'));
  paintWallpaper(ctx, r);
  return new Promise((resolve, reject) => canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('The PNG could not be made.'))), 'image/png'));
}

/** Background Generator (English only; see src/catalogue). */
export default function Tool() {
  useSeo('background-generator', copy);
  const [sizeKey, setSizeKey] = createSignal<SizeKey>('fhd');
  const [customW, setCustomW] = createSignal(1600);
  const [customH, setCustomH] = createSignal(900);
  const [kind, setKind] = createSignal<Kind>('mesh');
  const [angle, setAngle] = createSignal(135);
  const [stops, setStops] = createSignal<Stop[]>([
    { color: '#1b1f3b', at: 0 },
    { color: '#9b5de5', at: 60 },
    { color: '#ff7a45', at: 100 },
  ]);
  const [base, setBase] = createSignal('#15172e');
  const [points, setPoints] = createSignal<MeshPoint[]>([
    { color: '#9b5de5', x: 15, y: 20, size: 60 },
    { color: '#ff7a45', x: 85, y: 30, size: 55 },
    { color: '#3d5afe', x: 40, y: 95, size: 60 },
  ]);
  const [grain, setGrain] = createSignal(12);
  const [busy, setBusy] = createSignal(false);
  const [error, setError] = createSignal('');

  const size = () => {
    const k = sizeKey();
    if (k === 'custom') return { w: Math.round(customW()), h: Math.round(customH()) };
    const s = WALLPAPER_SIZES.find((x) => x.value === k)!;
    return { w: s.w, h: s.h };
  };
  const sizeError = () => {
    try {
      checkSize(size().w, size().h);
      return '';
    } catch (err) {
      return err instanceof Error ? err.message : 'That size cannot be painted.';
    }
  };

  const spec = (): GradientSpec => {
    switch (kind()) {
      case 'linear':
        return { kind: 'linear', angle: angle(), stops: stops() };
      case 'radial':
        return { kind: 'radial', shape: 'ellipse', x: 50, y: 40, stops: stops() };
      case 'mesh':
        return { kind: 'mesh', base: base(), points: points() };
    }
  };

  let canvas: HTMLCanvasElement | undefined;
  createEffect(() => {
    const s = spec();
    const g = grain();
    const p = previewSize(Math.max(16, size().w), Math.max(16, size().h), PREVIEW_MAX);
    if (!canvas) return;
    canvas.width = p.w;
    canvas.height = p.h;
    const ctx = canvas.getContext('2d');
    if (ctx) paintWallpaper(ctx, { spec: s, w: p.w, h: p.h, grain: g });
  });

  let abort: AbortController | null = null;
  onCleanup(() => abort?.abort());
  // A new setting makes any half-painted download stale.
  createEffect(on([spec, size, grain], () => abort?.abort(), { defer: true }));

  async function save() {
    const { w, h } = size();
    if (sizeError()) return;
    abort?.abort();
    const mine = new AbortController();
    abort = mine;
    setBusy(true);
    setError('');
    const req: WallpaperRequest = { spec: spec(), w, h, grain: grain() };
    try {
      const make = typeof OffscreenCanvas === 'undefined' ? null : workerOrNull(() => new Worker(new URL('../../core/css/wallpaper.worker.ts', import.meta.url), { type: 'module' }));
      const blob = await runOnce<WallpaperRequest, Blob>(make, req, { signal: mine.signal, fallback: paintHere });
      download(blob, `background-${w}x${h}.png`, 'image/png');
    } catch (err) {
      if (!(err instanceof Error && err.message === 'Cancelled')) setError(err instanceof Error ? err.message : 'The PNG could not be made.');
    } finally {
      if (abort === mine) setBusy(false);
    }
  }

  const rnd = (n: number) => randomBelow(n);
  const randomHex = () => `#${[rnd(256), rnd(256), rnd(256)].map((v) => v.toString(16).padStart(2, '0')).join('')}`;
  const setStop = (i: number, s: Partial<Stop>) => setStops((all) => all.map((v, j) => (j === i ? { ...v, ...s } : v)));
  const setPoint = (i: number, p: Partial<MeshPoint>) => setPoints((all) => all.map((v, j) => (j === i ? { ...v, ...p } : v)));

  return (
    <main class="mx-auto max-w-5xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="background-generator" preview={Preview}>
        {copy.heroNote}
      </ToolHero>
      <div class="mt-8 grid grid-cols-[minmax(0,1fr)] gap-6 md:grid-cols-[minmax(0,20rem)_minmax(0,1fr)]">
        <div class="space-y-4 rounded border border-border bg-surface p-4">
          <SelectField id="bg-size" label="Made for" value={sizeKey()} options={SIZE_OPTIONS} onChange={setSizeKey} />
          <Show when={sizeKey() === 'custom'}>
            <div class="grid grid-cols-2 gap-3">
              <NumberField id="bg-width" label="Width" value={customW()} min={16} step={1} unit="px" onChange={setCustomW} />
              <NumberField id="bg-height" label="Height" value={customH()} min={16} step={1} unit="px" onChange={setCustomH} />
            </div>
          </Show>
          <SegmentedControl
            aria-label="Style"
            options={[
              { value: 'mesh', label: 'Mesh' },
              { value: 'linear', label: 'Linear' },
              { value: 'radial', label: 'Radial' },
            ]}
            value={kind()}
            onChange={setKind}
          />
          <Show when={kind() === 'linear'}>
            <RangeField id="bg-angle" label="Angle" value={angle()} min={0} max={360} unit="deg" onChange={setAngle} />
          </Show>
          <Switch>
            <Match when={kind() !== 'mesh'}>
              <ControlGroup legend="Colours">
                <Index each={stops()}>
                  {(s, i) => (
                    <ItemCard>
                      <ColorField id={`bg-stop-${i}`} label={`Colour ${i + 1}`} value={s().color} onChange={(c) => setStop(i, { color: c })} />
                      <RangeField id={`bg-stop-${i}-at`} label="Position" value={s().at} min={0} max={100} unit="%" onChange={(at) => setStop(i, { at })} />
                    </ItemCard>
                  )}
                </Index>
              </ControlGroup>
            </Match>
            <Match when={kind() === 'mesh'}>
              <ColorField id="bg-base" label="Base colour" value={base()} onChange={setBase} />
              <ControlGroup legend="Colour blobs">
                <Index each={points()}>
                  {(p, i) => (
                    <ItemCard>
                      <ColorField id={`bg-blob-${i}`} label={`Blob ${i + 1}`} value={p().color} onChange={(c) => setPoint(i, { color: c })} />
                      <RangeField id={`bg-blob-${i}-size`} label="Reach" value={p().size} min={5} max={100} unit="%" onChange={(v) => setPoint(i, { size: v })} />
                    </ItemCard>
                  )}
                </Index>
                <div class="flex flex-wrap gap-2">
                  <GhostButton onClick={() => setPoints((all) => all.map((p) => ({ ...p, x: rnd(101), y: rnd(101) })))}>Shuffle blobs</GhostButton>
                  <GhostButton onClick={() => setPoints((all) => all.map((p) => ({ ...p, color: randomHex() })))}>New colours</GhostButton>
                </div>
              </ControlGroup>
            </Match>
          </Switch>
          <RangeField id="bg-grain" label="Grain" value={grain()} min={0} max={100} unit="%" onChange={setGrain} />
        </div>

        <div class="space-y-3 md:sticky md:top-4 md:self-start">
          <h2 class="m-0 text-sm font-medium">
            Preview <span class="font-normal text-muted">({size().w} x {size().h} pixels, shown smaller)</span>
          </h2>
          <canvas ref={canvas} class="block h-auto max-h-[32rem] max-w-full rounded border border-border" aria-label="Wallpaper preview" role="img" />
          <Show when={sizeError()}>
            <p class="rounded border border-danger bg-danger-soft p-3 text-sm text-fg" role="alert">
              {sizeError()}
            </p>
          </Show>
          <Show when={error()}>
            <p class="rounded border border-danger bg-danger-soft p-3 text-sm text-fg" role="alert">
              {error()}
            </p>
          </Show>
          <div class="flex flex-wrap items-center gap-3">
            <Button onClick={() => void save()} disabled={busy() || !!sizeError()}>
              {busy() ? 'Painting…' : `Download PNG (${size().w} x ${size().h})`}
            </Button>
            <Show when={busy()}>
              <GhostButton onClick={() => abort?.abort()}>Cancel</GhostButton>
            </Show>
          </div>
          <p class="m-0 text-xs text-muted">
            Painted on this device. The preview is drawn by the same code as the download, at a smaller size.
          </p>
        </div>
      </div>
      <ToolContent route="background-generator" copy={copy} />
    </main>
  );
}
