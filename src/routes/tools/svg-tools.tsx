import { createMemo, createSignal, For, onCleanup, Show } from 'solid-js';
import ToolHero from '../../components/ToolHero';
import { GhostButton, useCopy } from '../../components/DesignControls';
import SvgSource, { BackdropPicker, runSvg, SvgBackdrop, svgImageUrl, type Backdrop } from '../../components/SvgSource';
import { Preview } from '../previews/svg-tools';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { formatBytes } from '@core/files/sizes';
import type { SvgInspection } from '@core/svg/inspect';
import copy from '../../catalogue/svg-tools/copy';
import type { AnyToolKey, RouteKey } from '../../i18n/routes';

const KEY: string = 'svg-tools';
/** A browser gives an <img> of an SVG with no size of its own this default. */
const DEFAULT_SIZE = { width: 300, height: 150 };
/** Past this many lines the source list costs more to lay out than it is worth reading here. */
const MAX_LINES = 4000;
const ZOOMS = [0.1, 0.25, 0.5, 1, 2, 4, 8, 16, 32];

interface Loaded {
  name: string;
  text: string;
  url: string;
  info: SvgInspection;
}

/**
 * SVG Viewer (English only; see src/catalogue). The picture is an <img> of a
 * blob: URL, so it draws exactly as a browser draws an SVG image: scripts in
 * it never run and nothing external loads. See components/SvgSource.
 */
export default function Tool() {
  useSeo(KEY as RouteKey, copy);
  const [shown, setShown] = createSignal<Loaded | null>(null);
  const [error, setError] = createSignal('');
  const [busy, setBusy] = createSignal(false);
  const [backdrop, setBackdrop] = createSignal<Backdrop>('checker');
  const [zoom, setZoom] = createSignal<number | 'fit'>('fit');
  const { copied, copy: copyText } = useCopy();
  let viewport: HTMLDivElement | undefined;
  let run = 0;

  const release = () => {
    const s = shown();
    if (s) URL.revokeObjectURL(s.url);
  };
  onCleanup(release);

  async function load(text: string, name: string) {
    const mine = ++run;
    setError('');
    setBusy(true);
    try {
      const info = await runSvg({ op: 'inspect', text });
      if (mine !== run) return;
      release();
      setShown({ name, text, url: svgImageUrl(text), info });
      setZoom('fit');
    } catch (e) {
      if (mine === run) setError(`This file cannot be shown: ${e instanceof Error ? e.message : String(e)}`);
    } finally {
      if (mine === run) setBusy(false);
    }
  }

  const base = () => shown()?.info.size ?? DEFAULT_SIZE;
  const fitScale = () => {
    const b = base();
    const w = (viewport?.clientWidth ?? 640) - 32;
    return Math.max(0.01, Math.min(w / b.width, 480 / b.height));
  };
  const scale = () => {
    const z = zoom();
    return z === 'fit' ? fitScale() : z;
  };
  const step = (dir: 1 | -1) => {
    const now = scale();
    const next = dir > 0 ? ZOOMS.find((z) => z > now * 1.01) : [...ZOOMS].reverse().find((z) => z < now * 0.99);
    if (next) setZoom(next);
  };

  const lines = createMemo(() => shown()?.text.split(/\r\n|\r|\n/) ?? []);
  const active = () => shown()?.info.risks.filter((r) => r.kind === 'script' || r.kind === 'handler' || r.kind === 'foreignObject') ?? [];

  return (
    <main class="mx-auto max-w-3xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool={KEY as AnyToolKey} preview={Preview}>
        {copy.heroNote}
      </ToolHero>

      <div class="mt-8 space-y-6">
        <SvgSource id="svg-view-file" onText={(t, n) => void load(t, n)} busy={busy()} />

        <Show when={busy()}>
          <p class="m-0 text-sm text-muted" role="status">Reading the SVG…</p>
        </Show>
        <Show when={error()}>
          <p class="m-0 rounded border border-danger bg-danger-soft p-3 text-sm text-fg" role="alert">{error()}</p>
        </Show>

        <Show when={shown()}>
          {(s) => (
            <section class="space-y-4" aria-label="The SVG">
              <p class="m-0 text-sm text-fg">
                <span class="font-medium">{s().name}</span>
                <span class="text-muted">
                  {' · '}
                  {formatBytes(s().info.bytes)}
                  {' · '}
                  {s().info.size
                    ? `${Math.round(s().info.size!.width)} × ${Math.round(s().info.size!.height)} px`
                    : 'no size of its own, so browsers show it at 300 × 150 px'}
                  <Show when={s().info.viewBox}>{` · viewBox ${s().info.viewBox}`}</Show>
                </span>
              </p>
              <Show when={s().info.title}>
                <p class="m-0 text-sm text-muted">Title: {s().info.title}</p>
              </Show>
              <Show when={active().length > 0}>
                <p class="m-0 rounded border border-warning bg-warning-soft p-3 text-sm text-fg">
                  This file has active content ({active().map((r) => r.detail).slice(0, 3).join('; ')}). It did not run: the picture below
                  is shown the way a browser shows an image, which never runs scripts.
                </p>
              </Show>

              <div class="flex flex-wrap items-center gap-2">
                <BackdropPicker value={backdrop()} onChange={setBackdrop} />
                <GhostButton onClick={() => step(-1)} title="Zoom out">
                  <span aria-hidden="true">−</span>
                  <span class="sr-only">Zoom out</span>
                </GhostButton>
                <output class="min-w-16 text-center font-mono text-sm text-fg" aria-label="Zoom">
                  {Math.round(scale() * 100)}%
                </output>
                <GhostButton onClick={() => step(1)} title="Zoom in">
                  <span aria-hidden="true">+</span>
                  <span class="sr-only">Zoom in</span>
                </GhostButton>
                <GhostButton onClick={() => setZoom('fit')}>Fit</GhostButton>
                <GhostButton onClick={() => setZoom(1)}>Actual size</GhostButton>
              </div>

              <div ref={viewport}>
                <SvgBackdrop backdrop={backdrop()} class="max-h-[70vh] overflow-auto p-4">
                  <img
                    src={s().url}
                    alt={s().info.title ?? `The picture in ${s().name}`}
                    width={Math.max(1, Math.round(base().width * scale()))}
                    height={Math.max(1, Math.round(base().height * scale()))}
                    class="mx-auto block max-w-none"
                  />
                </SvgBackdrop>
              </div>

              <div class="space-y-2">
                <div class="flex flex-wrap items-center justify-between gap-2">
                  <h2 class="m-0 text-lg font-bold">Source</h2>
                  <GhostButton onClick={() => void copyText('source', s().text)}>
                    {copied() === 'source' ? 'Copied' : 'Copy source'}
                  </GhostButton>
                </div>
                <p class="m-0 text-xs text-muted">
                  {lines().length.toLocaleString('en')} lines. Shown as text, exactly as in the file.
                </p>
                <ol class="m-0 max-h-[60vh] list-decimal overflow-auto rounded border border-border bg-surface py-2 ps-14 pe-3 font-mono text-xs text-fg marker:text-muted">
                  <For each={lines().slice(0, MAX_LINES)}>{(line) => <li class="whitespace-pre-wrap break-all ps-2">{line || ' '}</li>}</For>
                </ol>
                <Show when={lines().length > MAX_LINES}>
                  <p class="m-0 text-xs text-muted">
                    The first {MAX_LINES.toLocaleString('en')} lines are listed. Copy source takes all of them.
                  </p>
                </Show>
              </div>
            </section>
          )}
        </Show>
      </div>
      <ToolContent route={KEY as AnyToolKey} copy={copy} />
    </main>
  );
}
