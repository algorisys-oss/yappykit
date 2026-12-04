import { createEffect, createSignal, on, onCleanup, onMount, Show } from 'solid-js';
import { Button } from '../../lib/zen';
import ToolHero from '../../components/ToolHero';
import MarkdownView from '../../components/MarkdownView';
import { Preview } from '../previews/markdown-editor';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { detectCapabilities, evaluate } from '@core/capability';
import { capabilitiesFor } from '../../lib/tool-capabilities';
import { NO_WORKERS, useMarkdownJob } from '../../lib/markdown-worker';
import { MAX_MARKDOWN_CHARS } from '@core/markdown/jobs';
import { fileStem } from '@core/markdown/html';
import copy from '../../catalogue/markdown-editor/copy';

const DRAFT_KEY = 'yappykit-markdown-draft';
const SAVE_DELAY = 400;

const START = `# Welcome

Write on the left and the page appears on the right. Everything you type is saved **in this browser only**, so it is still here when you come back.

## What works

- Headings, **bold**, *italic*, ~~strikethrough~~ and \`code\`
- [Links](https://example.com), tables and quotes
- Task lists:
  - [x] Write a draft
  - [ ] Download it as .md

| Shortcut | Result |
| --- | --- |
| \`**text**\` | **text** |
| \`> text\` | a quote |
`;

type Saved = 'idle' | 'saved' | 'blocked';

function readDraft(): string | null {
  try {
    return localStorage.getItem(DRAFT_KEY);
  } catch {
    return null;
  }
}

function writeDraft(text: string): boolean {
  try {
    localStorage.setItem(DRAFT_KEY, text);
    return true;
  } catch {
    // Private mode, storage turned off, or full: the visitor is told it was not kept.
    return false;
  }
}

/** Markdown Editor: write with a live preview, kept on this device (English only; see src/catalogue). */
export default function Tool() {
  useSeo('markdown-editor', copy);
  const supported = evaluate(capabilitiesFor('markdown-editor'), detectCapabilities()).supported;
  const [source, setSource] = createSignal('');
  const [loaded, setLoaded] = createSignal(false);
  const [saved, setSaved] = createSignal<Saved>('idle');
  const [fileError, setFileError] = createSignal('');
  const { result } = useMarkdownJob(() => (source().trim() ? { op: 'html' as const, md: source() } : null));

  onMount(() => {
    setSource(readDraft() ?? START);
    setLoaded(true);
  });

  let timer: ReturnType<typeof setTimeout> | undefined;
  createEffect(
    on(source, (text) => {
      if (!loaded()) return;
      clearTimeout(timer);
      timer = setTimeout(() => setSaved(writeDraft(text) ? 'saved' : 'blocked'), SAVE_DELAY);
    }, { defer: true }),
  );
  onCleanup(() => clearTimeout(timer));

  const html = () => {
    const r = result();
    return r?.ok && source().trim() ? r.value : '';
  };
  const error = () => {
    const r = result();
    return r && !r.ok ? r.error : '';
  };

  async function open(e: Event & { currentTarget: HTMLInputElement }) {
    const file = e.currentTarget.files?.[0];
    // Cleared so picking the same file again still fires.
    e.currentTarget.value = '';
    if (!file) return;
    setFileError('');
    if (file.size > MAX_MARKDOWN_CHARS * 4) {
      setFileError(`${file.name} is too large to edit here. This editor takes up to ${MAX_MARKDOWN_CHARS.toLocaleString('en')} characters.`);
      return;
    }
    if (source().trim() && source() !== START && !window.confirm('Replace what is in the editor with this file?')) return;
    try {
      setSource(await file.text());
    } catch {
      setFileError(`${file.name} could not be read.`);
    }
  }

  function download() {
    const url = URL.createObjectURL(new Blob([source()], { type: 'text/markdown;charset=utf-8' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = `${fileStem(source())}.md`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function clear() {
    if (!window.confirm('Clear the editor? The saved copy in this browser is cleared too.')) return;
    setSource('');
  }

  const savedNote = () =>
    saved() === 'blocked'
      ? 'Not saved: this browser is not letting the page store anything. Download the file to keep it.'
      : saved() === 'saved'
        ? 'Saved on this device.'
        : 'Saves in this browser as you type.';

  return (
    <main class="mx-auto max-w-6xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="markdown-editor" preview={Preview}>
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
        <div class="mt-8 space-y-4">
          <div class="flex flex-wrap items-center gap-2">
            <Button onClick={download} disabled={!source()}>
              Download .md
            </Button>
            <label class="inline-flex min-h-11 cursor-pointer items-center rounded border border-border bg-transparent px-4 text-sm font-medium text-fg transition hover:border-accent">
              Open a .md file
              <input type="file" accept=".md,.markdown,.mdown,.mkd,.txt,text/markdown,text/plain" class="sr-only" onChange={(e) => void open(e)} />
            </label>
            <button
              type="button"
              onClick={clear}
              disabled={!source()}
              class="inline-flex min-h-11 items-center rounded border border-border bg-transparent px-4 text-sm font-medium text-fg transition hover:border-accent disabled:cursor-not-allowed disabled:opacity-50"
            >
              Clear
            </button>
            <span class={`text-xs ${saved() === 'blocked' ? 'text-danger' : 'text-muted'}`} role="status">
              {savedNote()}
            </span>
          </div>

          <Show when={fileError() || error()}>
            <p class="rounded border border-danger bg-danger-soft p-3 text-sm text-fg" role="alert">
              {fileError() || error()}
            </p>
          </Show>

          <div class="grid gap-4 lg:grid-cols-2">
            <div>
              <label class="mb-2 block text-sm font-medium" for="md-editor-input">
                Markdown
              </label>
              <textarea
                id="md-editor-input"
                value={source()}
                onInput={(e) => setSource(e.currentTarget.value)}
                spellcheck={true}
                class="box-border block h-[36rem] w-full resize-y rounded border border-border bg-surface p-3 font-mono text-sm leading-relaxed text-fg"
              />
            </div>
            <div>
              <h2 class="mb-2 text-sm font-medium">Preview</h2>
              <div class="box-border h-[36rem] overflow-auto rounded border border-border bg-bg p-5">
                <Show when={html()} fallback={<p class="m-0 text-sm text-muted">The rendered page appears here as you type.</p>}>
                  <MarkdownView html={html()} label="Preview of the document" />
                </Show>
              </div>
            </div>
          </div>
        </div>
      </Show>

      <ToolContent route="markdown-editor" copy={copy} />
    </main>
  );
}
