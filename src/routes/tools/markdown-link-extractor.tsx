import { createMemo, createSignal, For, Show } from 'solid-js';
import { Button, SegmentedControl, Switch } from '../../lib/zen';
import ToolHero from '../../components/ToolHero';
import { Preview } from '../previews/markdown-link-extractor';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { detectCapabilities, evaluate } from '@core/capability';
import { capabilitiesFor } from '../../lib/tool-capabilities';
import { NO_WORKERS, useMarkdownJob } from '../../lib/markdown-worker';
import { linkKind, linksCsv, linkSummary, pickLinks, type LinkShow } from '@core/markdown/links';
import copy from '../../catalogue/markdown-link-extractor/copy';

/** A table this long is slow to scroll; the copy and the CSV still hold every link. */
const MAX_ROWS = 1000;

const KIND_LABEL = { image: 'Image', section: 'Section', email: 'Email', page: 'Link' } as const;

/** Markdown Link Extractor (English only; see src/catalogue). */
export default function Tool() {
  useSeo('markdown-link-extractor', copy);
  const supported = evaluate(capabilitiesFor('markdown-link-extractor'), detectCapabilities()).supported;
  const [source, setSource] = createSignal('');
  const [show, setShow] = createSignal<LinkShow>('all');
  const [unique, setUnique] = createSignal(false);
  const [copied, setCopied] = createSignal(false);
  const { result } = useMarkdownJob(() => (source().trim() ? { op: 'links' as const, md: source() } : null));

  const found = createMemo(() => {
    const r = result();
    return r?.ok && source().trim() ? r.value : [];
  });
  const shown = createMemo(() => pickLinks(found(), { show: show(), unique: unique() }));
  const error = () => {
    const r = result();
    return r && !r.ok ? r.error : '';
  };

  async function copyUrls() {
    await navigator.clipboard.writeText(shown().map((l) => l.url).join('\n'));
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  function downloadCsv() {
    const url = URL.createObjectURL(new Blob([linksCsv(shown())], { type: 'text/csv;charset=utf-8' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = 'markdown-links.csv';
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  return (
    <main class="mx-auto max-w-3xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="markdown-link-extractor" preview={Preview}>
        {copy.heroNote}
      </ToolHero>

      <Show
        when={supported}
        fallback={
          <p class="mt-8 rounded border border-danger bg-danger-soft p-3 text-sm text-fg" role="alert">
            {NO_WORKERS}
          </p>
        }
      >
        <div class="mt-8 space-y-5">
          <div>
            <label class="mb-2 block text-sm font-medium" for="md-links-input">
              Markdown
            </label>
            <textarea
              id="md-links-input"
              rows="10"
              value={source()}
              onInput={(e) => {
                setSource(e.currentTarget.value);
                setCopied(false);
              }}
              placeholder={'See the [guide](https://example.com/guide) and ![logo](img/logo.png).\n\n[docs]: https://example.com/docs'}
              spellcheck={false}
              class="box-border block w-full rounded border border-border bg-surface p-3 font-mono text-sm text-fg"
            />
          </div>

          <div class="flex flex-wrap items-center gap-x-6 gap-y-3">
            <SegmentedControl
              aria-label="Show"
              options={[
                { value: 'all', label: 'Links and images' },
                { value: 'links', label: 'Links only' },
                { value: 'images', label: 'Images only' },
              ]}
              value={show()}
              onChange={(v) => {
                setShow(v);
                setCopied(false);
              }}
            />
            <label class="flex items-center gap-3 text-sm text-fg">
              <Switch checked={unique()} onChange={setUnique} />
              Each address once
            </label>
          </div>

          <Show when={error()}>
            <p class="rounded border border-danger bg-danger-soft p-3 text-sm text-fg" role="alert">
              {error()}
            </p>
          </Show>

          <Show when={source().trim() && !error() && result()}>
            <section aria-live="polite">
              <h2 class="mb-2 text-base font-bold">Found</h2>
              <p class="mb-3 text-sm text-fg">{linkSummary(shown())}</p>
              <Show when={shown().length}>
                <div class="max-h-[28rem] overflow-auto rounded border border-border bg-bg">
                  <table class="w-full border-collapse text-sm">
                    <thead>
                      <tr class="bg-surface text-left">
                        <th class="px-3 py-2 font-medium">Text</th>
                        <th class="px-3 py-2 font-medium">Address</th>
                        <th class="px-3 py-2 font-medium">Kind</th>
                      </tr>
                    </thead>
                    <tbody>
                      <For each={shown().slice(0, MAX_ROWS)}>
                        {(l) => (
                          <tr class="border-t border-border align-top">
                            <td class="px-3 py-2 text-fg">{l.text || <span class="text-muted">(none)</span>}</td>
                            <td class="break-all px-3 py-2 font-mono text-xs text-fg">{l.url}</td>
                            <td class="px-3 py-2 text-muted">{KIND_LABEL[linkKind(l)]}</td>
                          </tr>
                        )}
                      </For>
                    </tbody>
                  </table>
                </div>
                <Show when={shown().length > MAX_ROWS}>
                  <p class="mt-1 text-xs text-muted">
                    Showing the first {MAX_ROWS.toLocaleString('en')}. Copy and the CSV include all{' '}
                    {shown().length.toLocaleString('en')}.
                  </p>
                </Show>
                <div class="mt-3 flex flex-wrap gap-2">
                  <Button onClick={() => void copyUrls()}>{copied() ? 'Copied' : 'Copy addresses'}</Button>
                  <button
                    type="button"
                    onClick={downloadCsv}
                    class="inline-flex items-center rounded border border-border bg-transparent px-4 py-2 text-sm font-medium text-fg transition hover:border-accent"
                  >
                    Download .csv
                  </button>
                </div>
              </Show>
            </section>
          </Show>
        </div>
      </Show>

      <ToolContent route="markdown-link-extractor" copy={copy} />
    </main>
  );
}
