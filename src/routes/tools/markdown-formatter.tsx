import { createSignal, Show } from 'solid-js';
import { Button, SegmentedControl, Switch } from '../../lib/zen';
import ToolHero from '../../components/ToolHero';
import { Preview } from '../previews/markdown-formatter';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { detectCapabilities, evaluate } from '@core/capability';
import { capabilitiesFor } from '../../lib/tool-capabilities';
import { NO_WORKERS, useMarkdownJob } from '../../lib/markdown-worker';
import { fileStem } from '@core/markdown/html';
import copy from '../../catalogue/markdown-formatter/copy';

const box = 'box-border block w-full rounded border border-border bg-surface p-3 font-mono text-sm text-fg';

/** Markdown Formatter (English only; see src/catalogue). */
export default function Tool() {
  useSeo('markdown-formatter', copy);
  const supported = evaluate(capabilitiesFor('markdown-formatter'), detectCapabilities()).supported;
  const [source, setSource] = createSignal('');
  const [bullet, setBullet] = createSignal<'-' | '*'>('-');
  const [renumber, setRenumber] = createSignal(true);
  const [copied, setCopied] = createSignal(false);
  const { result } = useMarkdownJob(() =>
    source().trim() ? { op: 'format' as const, md: source(), opts: { bullet: bullet(), renumber: renumber() } } : null,
  );

  const output = () => {
    const r = result();
    return r?.ok && source().trim() ? r.value : '';
  };
  const error = () => {
    const r = result();
    return r && !r.ok ? r.error : '';
  };
  const unchanged = () => output() !== '' && output() === source().replace(/\r\n?/g, '\n');

  async function copyOutput() {
    await navigator.clipboard.writeText(output());
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  function download() {
    const url = URL.createObjectURL(new Blob([output()], { type: 'text/markdown;charset=utf-8' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = `${fileStem(output())}.md`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="markdown-formatter" preview={Preview}>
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
          <div class="flex flex-wrap items-center gap-x-6 gap-y-3">
            <SegmentedControl
              aria-label="Bullet marker"
              options={[
                { value: '-', label: 'Bullets as -' },
                { value: '*', label: 'Bullets as *' },
              ]}
              value={bullet()}
              onChange={(v) => {
                setBullet(v);
                setCopied(false);
              }}
            />
            <label class="flex items-center gap-3 text-sm text-fg">
              <Switch checked={renumber()} onChange={setRenumber} />
              Number lists 1, 2, 3
            </label>
          </div>

          <div>
            <label class="mb-2 block text-sm font-medium" for="md-format-input">
              Markdown
            </label>
            <textarea
              id="md-format-input"
              rows="10"
              value={source()}
              onInput={(e) => {
                setSource(e.currentTarget.value);
                setCopied(false);
              }}
              placeholder={'Notes\n=====\n* one\n+ two\n1. first\n1. second'}
              spellcheck={false}
              class={box}
            />
          </div>

          <Show when={error()}>
            <p class="rounded border border-danger bg-danger-soft p-3 text-sm text-fg" role="alert">
              {error()}
            </p>
          </Show>

          <div>
            <label class="mb-2 block text-sm font-medium" for="md-format-output">
              Formatted Markdown
            </label>
            <textarea id="md-format-output" rows="12" readOnly value={output()} spellcheck={false} class={box} />
            <Show when={output()}>
              <p class="mt-1 text-xs text-muted">
                {unchanged()
                  ? 'Already tidy: nothing needed changing.'
                  : 'Renders exactly as before. Only the source changed.'}
              </p>
            </Show>
          </div>

          <div class="flex flex-wrap gap-2">
            <Button onClick={() => void copyOutput()} disabled={!output()}>
              {copied() ? 'Copied' : 'Copy result'}
            </Button>
            <button
              type="button"
              onClick={download}
              disabled={!output()}
              class="inline-flex items-center rounded border border-border bg-transparent px-4 py-2 text-sm font-medium text-fg transition hover:border-accent disabled:cursor-not-allowed disabled:opacity-50"
            >
              Download .md
            </button>
          </div>
        </div>
      </Show>

      <ToolContent route="markdown-formatter" copy={copy} />
    </main>
  );
}
