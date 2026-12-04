import { createSignal, Show } from 'solid-js';
import { Button, SegmentedControl } from '../../lib/zen';
import ToolHero from '../../components/ToolHero';
import { Preview } from '../previews/markdown-toc';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { detectCapabilities, evaluate } from '@core/capability';
import { capabilitiesFor } from '../../lib/tool-capabilities';
import { NO_WORKERS, useMarkdownJob } from '../../lib/markdown-worker';
import type { TocDepth } from '@core/markdown/toc-auto';
import copy from '../../catalogue/markdown-toc/copy';

const box = 'box-border block w-full rounded border border-border bg-surface p-3 font-mono text-sm text-fg';

/** Markdown Table of Contents (English only; see src/catalogue). */
export default function Tool() {
  useSeo('markdown-toc', copy);
  const supported = evaluate(capabilitiesFor('markdown-toc'), detectCapabilities()).supported;
  const [source, setSource] = createSignal('');
  const [depth, setDepth] = createSignal<TocDepth>('subsections');
  const [ordered, setOrdered] = createSignal(false);
  const [copied, setCopied] = createSignal(false);
  const { result } = useMarkdownJob(() =>
    source().trim() ? { op: 'toc' as const, md: source(), opts: { depth: depth(), ordered: ordered() } } : null,
  );

  const toc = () => {
    const r = result();
    return r?.ok && source().trim() ? r.value : '';
  };
  const message = () => {
    const r = result();
    if (!r || !source().trim()) return '';
    if (!r.ok) return r.error;
    return r.value ? '' : 'No headings found. Headings are lines that start with #, or text underlined with === or ---.';
  };

  async function copyToc() {
    await navigator.clipboard.writeText(toc());
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="markdown-toc" preview={Preview}>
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
            <label class="mb-2 block text-sm font-medium" for="md-toc-input">
              Markdown
            </label>
            <textarea
              id="md-toc-input"
              rows="10"
              value={source()}
              onInput={(e) => {
                setSource(e.currentTarget.value);
                setCopied(false);
              }}
              placeholder={'# My project\n\n## Install\n\n### From npm\n\n## Usage'}
              spellcheck={false}
              class={box}
            />
          </div>

          <div class="flex flex-wrap items-start gap-x-8 gap-y-4">
            <div>
              <p class="mb-2 text-sm font-medium">How deep</p>
              <SegmentedControl
                aria-label="How deep"
                options={[
                  { value: 'sections', label: 'Sections' },
                  { value: 'subsections', label: 'With subsections' },
                  { value: 'all', label: 'Every heading' },
                ]}
                value={depth()}
                onChange={(v) => {
                  setDepth(v);
                  setCopied(false);
                }}
              />
            </div>
            <div>
              <p class="mb-2 text-sm font-medium">List style</p>
              <SegmentedControl
                aria-label="List style"
                options={[
                  { value: 'bullets', label: 'Bullets' },
                  { value: 'numbers', label: 'Numbers' },
                ]}
                value={ordered() ? 'numbers' : 'bullets'}
                onChange={(v) => {
                  setOrdered(v === 'numbers');
                  setCopied(false);
                }}
              />
            </div>
          </div>
          <p class="-mt-2 text-xs text-muted">
            A single # title is left out, so the contents start at its sections.
          </p>

          <Show when={message()}>
            <p class="rounded border border-border bg-surface p-3 text-sm text-fg" role="status">
              {message()}
            </p>
          </Show>

          <div>
            <label class="mb-2 block text-sm font-medium" for="md-toc-output">
              Table of contents
            </label>
            <textarea id="md-toc-output" rows="8" readOnly value={toc()} spellcheck={false} class={box} />
            <p class="mt-1 text-xs text-muted">
              Links use the anchors GitHub, GitLab and most Markdown renderers give headings.
            </p>
          </div>

          <Button onClick={() => void copyToc()} disabled={!toc()}>
            {copied() ? 'Copied' : 'Copy table of contents'}
          </Button>
        </div>
      </Show>

      <ToolContent route="markdown-toc" copy={copy} />
    </main>
  );
}
