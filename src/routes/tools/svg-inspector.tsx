import { createSignal, For, onCleanup, Show } from 'solid-js';
import ToolHero from '../../components/ToolHero';
import SvgSource, { runSvg, SvgBackdrop, svgImageUrl } from '../../components/SvgSource';
import { Preview } from '../previews/svg-inspector';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { formatBytes } from '@core/files/sizes';
import type { SvgInspection, SvgRisk } from '@core/svg/inspect';
import copy from '../../catalogue/svg-inspector/copy';
import type { AnyToolKey, RouteKey } from '../../i18n/routes';

const KEY: string = 'svg-inspector';
const MAX_IDS = 300;

const RISK_LABEL: Record<SvgRisk['kind'], string> = {
  script: 'Script',
  handler: 'Event handler',
  foreignObject: 'Embedded HTML',
  external: 'External file',
  link: 'Link',
};

/** A colour from the file, shown as a swatch only when the browser agrees it is a colour, so no other CSS can ride along. */
const swatchable = (v: string) => typeof CSS !== 'undefined' && CSS.supports('color', v);

/** SVG Inspector (English only; see src/catalogue). Reads the file as text in a worker; the thumbnail is an image, never markup. */
export default function Tool() {
  useSeo(KEY as RouteKey, copy);
  const [info, setInfo] = createSignal<{ name: string; url: string; r: SvgInspection } | null>(null);
  const [error, setError] = createSignal('');
  const [busy, setBusy] = createSignal(false);
  let run = 0;

  const release = () => {
    const i = info();
    if (i) URL.revokeObjectURL(i.url);
  };
  onCleanup(release);

  async function load(text: string, name: string) {
    const mine = ++run;
    setError('');
    setBusy(true);
    try {
      const r = await runSvg({ op: 'inspect', text });
      if (mine !== run) return;
      release();
      setInfo({ name, url: svgImageUrl(text), r });
    } catch (e) {
      if (mine === run) setError(`This file cannot be read: ${e instanceof Error ? e.message : String(e)}`);
    } finally {
      if (mine === run) setBusy(false);
    }
  }

  const row = 'contents';
  return (
    <main class="mx-auto max-w-3xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool={KEY as AnyToolKey} preview={Preview}>
        {copy.heroNote}
      </ToolHero>

      <div class="mt-8 space-y-6">
        <SvgSource id="svg-inspect-file" onText={(t, n) => void load(t, n)} busy={busy()} />
        <Show when={busy()}>
          <p class="m-0 text-sm text-muted" role="status">Reading the SVG…</p>
        </Show>
        <Show when={error()}>
          <p class="m-0 rounded border border-danger bg-danger-soft p-3 text-sm text-fg" role="alert">{error()}</p>
        </Show>

        <Show when={info()}>
          {(i) => {
            const r = () => i().r;
            const largest = () => Math.max(1, ...r().breakdown.map((b) => b.bytes));
            return (
              <section class="space-y-8" aria-label="What is in the SVG">
                <div class="flex flex-wrap items-start gap-4">
                  <SvgBackdrop backdrop="checker" class="p-2">
                    <img src={i().url} alt={r().title ?? `The picture in ${i().name}`} class="block h-24 w-24 object-contain" />
                  </SvgBackdrop>
                  <dl class="m-0 grid min-w-0 flex-1 grid-cols-[max-content_1fr] gap-x-4 gap-y-1 text-sm">
                    <div class={row}>
                      <dt class="text-muted">File</dt>
                      <dd class="m-0 break-all text-fg">{i().name}</dd>
                    </div>
                    <div class={row}>
                      <dt class="text-muted">File size</dt>
                      <dd class="m-0 font-mono text-fg">{formatBytes(r().bytes)}</dd>
                    </div>
                    <div class={row}>
                      <dt class="text-muted">Width × height</dt>
                      <dd class="m-0 font-mono text-fg">
                        {r().width ?? 'not set'} × {r().height ?? 'not set'}
                        <Show when={r().size}>{(s) => ` (${Math.round(s().width)} × ${Math.round(s().height)} px)`}</Show>
                      </dd>
                    </div>
                    <div class={row}>
                      <dt class="text-muted">viewBox</dt>
                      <dd class="m-0 font-mono text-fg">{r().viewBox ?? 'none'}</dd>
                    </div>
                    <div class={row}>
                      <dt class="text-muted">Title</dt>
                      <dd class="m-0 text-fg">{r().title ?? 'none'}</dd>
                    </div>
                    <div class={row}>
                      <dt class="text-muted">Elements</dt>
                      <dd class="m-0 font-mono text-fg">{r().elements.toLocaleString('en')}</dd>
                    </div>
                  </dl>
                </div>

                <div class="space-y-2">
                  <h2 class="m-0 text-lg font-bold">Scripts and external references</h2>
                  <Show
                    when={r().risks.length > 0}
                    fallback={
                      <p class="m-0 rounded border border-success bg-success-soft p-3 text-sm text-fg">
                        None found: no scripts, event handlers, embedded HTML or external references.
                      </p>
                    }
                  >
                    <p class="m-0 text-sm text-muted">
                      These do nothing when the SVG is used as an image, and run or load when it is pasted into a web page as markup.
                    </p>
                    <ul class="m-0 list-none space-y-1 rounded border border-warning bg-warning-soft p-3 text-sm text-fg">
                      <For each={r().risks.slice(0, 100)}>
                        {(x) => (
                          <li class="break-all">
                            <span class="font-medium">{RISK_LABEL[x.kind]}:</span> <span class="font-mono">{x.detail}</span>
                          </li>
                        )}
                      </For>
                      <Show when={r().risks.length > 100}>
                        <li class="text-muted">and {r().risks.length - 100} more</li>
                      </Show>
                    </ul>
                  </Show>
                </div>

                <div class="space-y-2">
                  <h2 class="m-0 text-lg font-bold">What takes the space</h2>
                  <ul class="m-0 list-none space-y-2 p-0">
                    <For each={r().breakdown}>
                      {(b) => (
                        <li class="text-sm">
                          <div class="flex justify-between gap-2">
                            <span class="text-fg">{b.label}</span>
                            <span class="font-mono text-muted">
                              {formatBytes(b.bytes)} ({Math.round((b.bytes / Math.max(1, r().bytes)) * 100)}%)
                            </span>
                          </div>
                          <div class="mt-1 h-2 rounded-sm bg-surface">
                            <div class="h-2 rounded-sm bg-accent" style={{ width: `${(b.bytes / largest()) * 100}%` }} />
                          </div>
                        </li>
                      )}
                    </For>
                  </ul>
                </div>

                <div class="space-y-2">
                  <h2 class="m-0 text-lg font-bold">Colours</h2>
                  <Show when={r().colours.length > 0} fallback={<p class="m-0 text-sm text-muted">No colours are written in the file; everything is black or inherited.</p>}>
                    <ul class="m-0 flex list-none flex-wrap gap-2 p-0">
                      <For each={r().colours}>
                        {(c) => (
                          <li class="flex items-center gap-2 rounded border border-border bg-surface px-2 py-1 text-sm">
                            <Show when={swatchable(c.value)}>
                              <span class="inline-block h-5 w-5 rounded-sm border border-border" style={{ 'background-color': c.value }} />
                            </Show>
                            <span class="font-mono text-fg">{c.value}</span>
                            <span class="text-xs text-muted">×{c.count}</span>
                          </li>
                        )}
                      </For>
                    </ul>
                  </Show>
                </div>

                <div class="grid gap-6 sm:grid-cols-2">
                  <div class="space-y-2">
                    <h2 class="m-0 text-lg font-bold">Elements by type</h2>
                    <table class="w-full border-collapse text-sm">
                      <tbody>
                        <For each={r().counts}>
                          {(c) => (
                            <tr class="border-b border-border">
                              <td class="py-1 font-mono text-fg">&lt;{c.name}&gt;</td>
                              <td class="py-1 text-right font-mono text-muted">{c.count.toLocaleString('en')}</td>
                            </tr>
                          )}
                        </For>
                      </tbody>
                    </table>
                  </div>
                  <div class="space-y-6">
                    <div class="space-y-2">
                      <h2 class="m-0 text-lg font-bold">Fonts</h2>
                      <Show when={r().fonts.length > 0} fallback={<p class="m-0 text-sm text-muted">None named.</p>}>
                        <p class="m-0 text-sm text-fg">{r().fonts.join(', ')}</p>
                        <p class="m-0 text-xs text-muted">Text in these fonts draws in a fallback font on a device that does not have them.</p>
                      </Show>
                    </div>
                    <div class="space-y-2">
                      <h2 class="m-0 text-lg font-bold">Images inside</h2>
                      <Show when={r().images.length > 0} fallback={<p class="m-0 text-sm text-muted">None.</p>}>
                        <ul class="m-0 list-none space-y-1 p-0 text-sm">
                          <For each={r().images}>
                            {(im) => (
                              <li class="break-all text-fg">
                                {im.embedded ? `Embedded ${im.mime ?? 'image'}, ${formatBytes(im.bytes)}` : 'External: '}
                                <Show when={!im.embedded}>
                                  <span class="font-mono">{im.href}</span>
                                </Show>
                              </li>
                            )}
                          </For>
                        </ul>
                      </Show>
                    </div>
                  </div>
                </div>

                <div class="space-y-2">
                  <h2 class="m-0 text-lg font-bold">IDs ({r().ids.length.toLocaleString('en')})</h2>
                  <Show when={r().ids.length > 0} fallback={<p class="m-0 text-sm text-muted">No element has an id.</p>}>
                    <ul class="m-0 flex list-none flex-wrap gap-1.5 p-0">
                      <For each={r().ids.slice(0, MAX_IDS)}>
                        {(id) => <li class="rounded border border-border bg-surface px-2 py-0.5 font-mono text-xs text-fg">{id}</li>}
                      </For>
                    </ul>
                    <Show when={r().ids.length > MAX_IDS}>
                      <p class="m-0 text-xs text-muted">The first {MAX_IDS} are listed.</p>
                    </Show>
                  </Show>
                </div>
              </section>
            );
          }}
        </Show>
      </div>
      <ToolContent route={KEY as AnyToolKey} copy={copy} />
    </main>
  );
}
