import { createSignal, Show } from 'solid-js';
import ToolHero from '../../components/ToolHero';
import MarkdownView from '../../components/MarkdownView';
import { Preview } from '../previews/markdown-preview';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { detectCapabilities, evaluate } from '@core/capability';
import { capabilitiesFor } from '../../lib/tool-capabilities';
import { NO_WORKERS, useMarkdownJob } from '../../lib/markdown-worker';
import copy from '../../catalogue/markdown-preview/copy';

/** Markdown Preview: paste Markdown, read it rendered (English only; see src/catalogue). */
export default function Tool() {
  useSeo('markdown-preview', copy);
  const supported = evaluate(capabilitiesFor('markdown-preview'), detectCapabilities()).supported;
  const [source, setSource] = createSignal('');
  const { result } = useMarkdownJob(() => (source().trim() ? { op: 'html' as const, md: source() } : null));

  const html = () => {
    const r = result();
    return r?.ok ? r.value : '';
  };
  const error = () => {
    const r = result();
    return r && !r.ok ? r.error : '';
  };

  return (
    <main class="mx-auto max-w-3xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="markdown-preview" preview={Preview}>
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
            <label class="mb-2 block text-sm font-medium" for="md-preview-input">
              Markdown
            </label>
            <textarea
              id="md-preview-input"
              rows="12"
              value={source()}
              onInput={(e) => setSource(e.currentTarget.value)}
              placeholder={'# A heading\n\nSome **bold** text, a [link](https://example.com) and a list:\n\n- one\n- two'}
              spellcheck={false}
              class="box-border block w-full rounded border border-border bg-surface p-3 font-mono text-sm text-fg"
            />
            <p class="mt-1 text-xs text-muted">
              GitHub-style Markdown: tables, task lists, strikethrough and fenced code all render.
            </p>
          </div>

          <Show when={error()}>
            <p class="rounded border border-danger bg-danger-soft p-3 text-sm text-fg" role="alert">
              {error()}
            </p>
          </Show>

          <section aria-live="polite">
            <h2 class="mb-2 text-base font-bold">Preview</h2>
            <div class="min-h-24 rounded border border-border bg-bg p-5">
              <Show when={html()} fallback={<p class="m-0 text-sm text-muted">Type or paste Markdown above to see it rendered here.</p>}>
                <MarkdownView html={html()} label="Rendered Markdown" />
              </Show>
            </div>
          </section>
        </div>
      </Show>

      <ToolContent route="markdown-preview" copy={copy} />
    </main>
  );
}
