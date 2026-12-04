import { createMemo, createSignal, Show } from 'solid-js';
import DOMPurify from 'dompurify';
import { Button, SegmentedControl } from '../../lib/zen';
import ToolHero from '../../components/ToolHero';
import { Preview } from '../previews/markdown-to-html';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { detectCapabilities, evaluate } from '@core/capability';
import { capabilitiesFor } from '../../lib/tool-capabilities';
import { NO_WORKERS, useMarkdownJob } from '../../lib/markdown-worker';
import { fileStem, htmlPage } from '@core/markdown/html';
import copy from '../../catalogue/markdown-to-html/copy';

type Use = 'fragment' | 'page';

const box = 'box-border block w-full rounded border border-border bg-surface p-3 font-mono text-sm text-fg';

/** Markdown to HTML: the HTML source, to copy or save (English only; see src/catalogue). */
export default function Tool() {
  useSeo('markdown-to-html', copy);
  const supported = evaluate(capabilitiesFor('markdown-to-html'), detectCapabilities()).supported;
  const [source, setSource] = createSignal('');
  const [use, setUse] = createSignal<Use>('fragment');
  const [copied, setCopied] = createSignal(false);
  const { result } = useMarkdownJob(() => (source().trim() ? { op: 'html' as const, md: source() } : null));

  // Cleaned the way renderMarkdown cleans: raw HTML in the Markdown stays, anything that runs code goes.
  const output = createMemo(() => {
    const r = result();
    if (!r?.ok || !source().trim()) return '';
    const body = DOMPurify.sanitize(r.value);
    if (use() === 'fragment') return body;
    // The title is the rendered first <h1>, read from an inert parse rather than by parsing the Markdown again here.
    const h1 = new DOMParser().parseFromString(body, 'text/html').querySelector('h1');
    return htmlPage(body, h1?.textContent?.trim() ?? '');
  });
  const error = () => {
    const r = result();
    return r && !r.ok ? r.error : '';
  };

  async function copyOutput() {
    await navigator.clipboard.writeText(output());
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  function download() {
    const url = URL.createObjectURL(new Blob([output()], { type: 'text/html;charset=utf-8' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = `${fileStem(source())}.html`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  return (
    <main class="mx-auto max-w-3xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="markdown-to-html" preview={Preview}>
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
            <label class="mb-2 block text-sm font-medium" for="md-html-input">
              Markdown
            </label>
            <textarea
              id="md-html-input"
              rows="10"
              value={source()}
              onInput={(e) => {
                setSource(e.currentTarget.value);
                setCopied(false);
              }}
              placeholder={'# Release notes\n\n- Faster **exports**\n- New [guide](https://example.com/guide)'}
              spellcheck={false}
              class={box}
            />
          </div>

          <div>
            <p class="mb-2 text-sm font-medium">What the HTML is for</p>
            <SegmentedControl
              aria-label="What the HTML is for"
              options={[
                { value: 'fragment', label: 'Pasting into a page or CMS' },
                { value: 'page', label: 'A web page of its own' },
              ]}
              value={use()}
              onChange={(v) => {
                setUse(v);
                setCopied(false);
              }}
            />
            <p class="mt-2 text-xs text-muted">
              {use() === 'fragment'
                ? 'Just the HTML for the content, with no <html> or <head>, ready to drop into an existing page.'
                : 'A complete .html file with a doctype, UTF-8 and the first # heading as its title. It opens in any browser.'}
            </p>
          </div>

          <Show when={error()}>
            <p class="rounded border border-danger bg-danger-soft p-3 text-sm text-fg" role="alert">
              {error()}
            </p>
          </Show>

          <div>
            <label class="mb-2 block text-sm font-medium" for="md-html-output">
              HTML
            </label>
            <textarea id="md-html-output" rows="12" readOnly value={output()} spellcheck={false} class={box} />
            <p class="mt-1 text-xs text-muted">
              Raw HTML in your Markdown is kept. Scripts, event handlers and javascript: links are removed.
            </p>
          </div>

          <div class="flex flex-wrap gap-2">
            <Button onClick={() => void copyOutput()} disabled={!output()}>
              {copied() ? 'Copied' : 'Copy HTML'}
            </Button>
            <button
              type="button"
              onClick={download}
              disabled={!output()}
              class="inline-flex items-center rounded border border-border bg-transparent px-4 py-2 text-sm font-medium text-fg transition hover:border-accent disabled:cursor-not-allowed disabled:opacity-50"
            >
              Download .html
            </button>
          </div>
        </div>
      </Show>

      <ToolContent route="markdown-to-html" copy={copy} />
    </main>
  );
}
