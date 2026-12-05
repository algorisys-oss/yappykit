import { createSignal, For, onCleanup, Show } from 'solid-js';
import ToolHero from '../../components/ToolHero';
import { download, GhostButton, useCopy } from '../../components/DesignControls';
import { Button } from '../../lib/zen';
import SvgSource, { baseName, runSvg, SvgBackdrop, svgImageUrl } from '../../components/SvgSource';
import { Preview } from '../previews/svg-optimizer';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { formatBytes } from '@core/files/sizes';
import { decimalsFor, type Detail, type OptimizeResult } from '@core/svg/optimize';
import { parseViewBox, type Size } from '@core/svg/size';
import { pixelDifference } from '@core/svg/compare';
import copy from '../../catalogue/svg-optimizer/copy';
import type { AnyToolKey, RouteKey } from '../../i18n/routes';

const KEY: string = 'svg-optimizer';
/** The side of the square both versions are drawn into for the pixel check. */
const CHECK_SIDE = 400;

type Level = 'exact' | Detail;

const LEVELS: { value: Level; label: string; hint: string }[] = [
  { value: 'invisible', label: 'Invisible rounding', hint: 'Recommended. Numbers keep enough decimals that no edge moves by a visible amount.' },
  { value: 'small', label: 'Smallest file', hint: 'Rounds harder. Usually still invisible; check the comparison below.' },
  { value: 'exact', label: 'Every number exactly', hint: 'No rounding at all. Only lossless clean-up.' },
];

type Check = { state: 'same' } | { state: 'differs'; share: number } | { state: 'unavailable' };

interface Source {
  name: string;
  text: string;
  /** The longest side of the drawing in its own units, which sets how many decimals matter. */
  extent: number | null;
  size: Size | null;
}

/** Draw an SVG image into a CHECK_SIDE square and read its pixels back. */
async function pixelsOf(url: string, size: Size | null): Promise<Uint8ClampedArray> {
  const img = new Image();
  img.src = url;
  await img.decode();
  const w = size?.width ?? (img.naturalWidth || 300);
  const h = size?.height ?? (img.naturalHeight || 150);
  const k = CHECK_SIDE / Math.max(w, h);
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(w * k));
  canvas.height = Math.max(1, Math.round(h * k));
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) throw new Error('no canvas');
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
  return ctx.getImageData(0, 0, canvas.width, canvas.height).data;
}

/**
 * SVG Optimizer (English only; see src/catalogue). The work runs in a worker
 * (core/svg/optimize); both versions are then drawn as images, side by side
 * and into canvases, so the visitor sees, and the page measures, that the
 * picture did not change.
 */
export default function Tool() {
  useSeo(KEY as RouteKey, copy);
  const [source, setSource] = createSignal<Source | null>(null);
  const [level, setLevel] = createSignal<Level>('invisible');
  const [result, setResult] = createSignal<OptimizeResult | null>(null);
  const [urls, setUrls] = createSignal<{ before: string; after: string } | null>(null);
  const [check, setCheck] = createSignal<Check | null>(null);
  const [error, setError] = createSignal('');
  const [busy, setBusy] = createSignal(false);
  const { copied, copy: copyText } = useCopy();
  let run = 0;

  const release = () => {
    const u = urls();
    if (u) {
      URL.revokeObjectURL(u.before);
      URL.revokeObjectURL(u.after);
    }
  };
  onCleanup(release);

  const precision = (l: Level, s: Source | null) => (l === 'exact' ? null : decimalsFor(s?.extent ?? null, l));

  async function load(text: string, name: string) {
    setError('');
    setBusy(true);
    try {
      const info = await runSvg({ op: 'inspect', text });
      const vb = parseViewBox(info.viewBox ?? undefined);
      const extent = vb ? Math.max(vb[2], vb[3]) : info.size ? Math.max(info.size.width, info.size.height) : null;
      setSource({ name, text, extent, size: info.size });
      await optimise();
    } catch (e) {
      setBusy(false);
      setError(`This file cannot be optimised: ${e instanceof Error ? e.message : String(e)}`);
    }
  }

  async function optimise() {
    const s = source();
    if (!s) return;
    const mine = ++run;
    setBusy(true);
    setCheck(null);
    try {
      const r = await runSvg({ op: 'optimize', text: s.text, precision: precision(level(), s) });
      if (mine !== run) return;
      release();
      const u = { before: svgImageUrl(s.text), after: svgImageUrl(r.output) };
      setUrls(u);
      setResult(r);
      setBusy(false);
      try {
        const [a, b] = await Promise.all([pixelsOf(u.before, s.size), pixelsOf(u.after, s.size)]);
        if (mine !== run) return;
        const d = pixelDifference(a, b);
        setCheck(d.differing === 0 ? { state: 'same' } : { state: 'differs', share: d.differing / d.total });
      } catch {
        // Some engines refuse to read back a canvas an SVG was drawn into.
        if (mine === run) setCheck({ state: 'unavailable' });
      }
    } catch (e) {
      if (mine === run) {
        setBusy(false);
        setError(`This file cannot be optimised: ${e instanceof Error ? e.message : String(e)}`);
      }
    }
  }

  const choose = (l: Level) => {
    setLevel(l);
    void optimise();
  };
  const saved = () => {
    const r = result();
    return r ? Math.round((1 - r.after / Math.max(1, r.before)) * 100) : 0;
  };
  const outName = () => `${baseName(source()?.name ?? 'image.svg')}.min.svg`;

  return (
    <main class="mx-auto max-w-3xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool={KEY as AnyToolKey} preview={Preview}>
        {copy.heroNote}
      </ToolHero>

      <div class="mt-8 space-y-6">
        <SvgSource id="svg-opt-file" onText={(t, n) => void load(t, n)} busy={busy()} />

        <fieldset class="m-0 min-w-0 space-y-2 border-0 p-0">
          <legend class="mb-2 p-0 text-sm font-bold">How much detail to keep</legend>
          <For each={LEVELS}>
            {(l) => (
              <label class="flex cursor-pointer items-start gap-3 text-sm text-fg">
                <input
                  type="radio"
                  name="svg-opt-level"
                  value={l.value}
                  checked={level() === l.value}
                  onChange={() => choose(l.value)}
                  class="mt-1 h-4 w-4 accent-[var(--zen-color-primary)]"
                />
                <span>
                  <span class="font-medium">{l.label}</span>
                  <span class="block text-xs text-muted">
                    {l.hint}
                    <Show when={source() && l.value !== 'exact'}>{` For this drawing: ${precision(l.value, source())} decimal ${precision(l.value, source()) === 1 ? 'place' : 'places'}.`}</Show>
                  </span>
                </span>
              </label>
            )}
          </For>
        </fieldset>

        <Show when={busy()}>
          <p class="m-0 text-sm text-muted" role="status">Optimising…</p>
        </Show>
        <Show when={error()}>
          <p class="m-0 rounded border border-danger bg-danger-soft p-3 text-sm text-fg" role="alert">{error()}</p>
        </Show>

        <Show when={result() && urls() ? { r: result()!, u: urls()! } : null}>
          {(v) => (
            <section class="space-y-6" aria-label="The optimised SVG">
              <div class="rounded border border-border bg-surface p-4">
                <p class="m-0 text-2xl font-bold text-fg">
                  {formatBytes(v().r.before)} → {formatBytes(v().r.after)}
                </p>
                <p class="m-0 mt-1 text-sm text-muted">
                  {saved() > 0 ? `${saved()}% smaller.` : 'Nothing safe was left to remove; the file was already lean.'}
                </p>
                <Show when={v().r.changes.length > 0}>
                  <ul class="m-0 mt-3 list-none space-y-0.5 p-0 text-sm text-fg">
                    <For each={v().r.changes}>
                      {(c) => (
                        <li>
                          {c.label}: <span class="font-mono">{c.count}</span>
                        </li>
                      )}
                    </For>
                  </ul>
                </Show>
              </div>

              <div class="grid gap-4 sm:grid-cols-2">
                <figure class="m-0 space-y-1">
                  <SvgBackdrop backdrop="checker" class="p-2">
                    <img src={v().u.before} alt="The original SVG" class="mx-auto block h-48 w-full object-contain" />
                  </SvgBackdrop>
                  <figcaption class="text-xs text-muted">Before</figcaption>
                </figure>
                <figure class="m-0 space-y-1">
                  <SvgBackdrop backdrop="checker" class="p-2">
                    <img src={v().u.after} alt="The optimised SVG" class="mx-auto block h-48 w-full object-contain" />
                  </SvgBackdrop>
                  <figcaption class="text-xs text-muted">After</figcaption>
                </figure>
              </div>

              <Show when={check()}>
                {(c) => (
                  <p
                    class={`m-0 rounded border p-3 text-sm text-fg ${c().state === 'same' ? 'border-success bg-success-soft' : c().state === 'differs' ? 'border-warning bg-warning-soft' : 'border-border bg-surface'}`}
                    role="status"
                  >
                    {c().state === 'same'
                      ? `Both versions were drawn at ${CHECK_SIDE} px and compared: they match.`
                      : c().state === 'differs'
                        ? `Drawn at ${CHECK_SIDE} px, ${((c() as { share: number }).share * 100).toFixed(2)}% of the pixels differ visibly. Compare the two pictures, or keep every number exactly.`
                        : 'This browser would not let the page read the drawn pixels back, so compare the two pictures by eye.'}
                  </p>
                )}
              </Show>

              <div class="flex flex-wrap gap-2">
                <Button onClick={() => download(v().r.output, outName(), 'image/svg+xml')}>Download optimised SVG</Button>
                <GhostButton onClick={() => void copyText('svg', v().r.output)}>{copied() === 'svg' ? 'Copied' : 'Copy code'}</GhostButton>
              </div>
              <div>
                <label class="mb-2 block text-sm font-medium" for="svg-opt-output">
                  Optimised SVG code
                </label>
                <textarea
                  id="svg-opt-output"
                  readOnly
                  rows="6"
                  value={v().r.output.length > 200_000 ? `${v().r.output.slice(0, 200_000)}…` : v().r.output}
                  class="box-border block w-full rounded border border-border bg-bg p-2 font-mono text-xs text-fg"
                />
                <Show when={v().r.output.length > 200_000}>
                  <p class="m-0 mt-1 text-xs text-muted">The box shows the start; Download and Copy code take the whole file.</p>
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
