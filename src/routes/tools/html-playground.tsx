import { createEffect, createMemo, createSignal, For, on, Show } from 'solid-js';
import { Button } from '../../lib/zen';
import ToolHero from '../../components/ToolHero';
import SandboxFrame, { type ConsoleEntry } from '../../components/SandboxFrame';
import { HtmlPlaygroundPreview } from '../playground-previews';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { buildSrcdoc, SANDBOX_FLAGS } from '@core/playground/srcdoc';
import copy from '../../catalogue/html-playground/copy';

const START_HTML = `<h1>Hello</h1>
<p>Edit the HTML, CSS and JavaScript. The preview updates as you type.</p>
<button id="go">Count clicks</button>`;

const START_CSS = `body { font: 16px/1.5 system-ui, sans-serif; padding: 1rem; }
h1 { color: rebeccapurple; }`;

const START_JS = `let clicks = 0;
document.getElementById('go').addEventListener('click', () => {
  clicks += 1;
  console.log('Clicked', clicks, 'times');
});`;

const LEVEL_CLASS: Record<string, string> = {
  error: 'border-danger bg-danger-soft',
  warn: 'border-warning bg-warning-soft',
};

let runs = 0;

/**
 * HTML, CSS and JS Playground (English only; see src/catalogue).
 *
 * HTML and CSS edits re-render at once. The script only re-runs on Run (or
 * Ctrl/Cmd+Enter): a half-typed loop such as `for (;;) {` would otherwise run
 * mid-keystroke, and an endless loop can hang the tab, because a sandboxed
 * frame may share this page's thread. Between runs the last script that was
 * run is kept, so a markup edit does not drop the behaviour.
 */
export default function Tool() {
  useSeo('html-playground', copy);
  const [html, setHtml] = createSignal(START_HTML);
  const [css, setCss] = createSignal(START_CSS);
  const [js, setJs] = createSignal(START_JS);
  // equals: false, so Run re-runs the same script rather than being ignored.
  const [ranJs, setRanJs] = createSignal(START_JS, { equals: false });
  const [log, setLog] = createSignal<ConsoleEntry[]>([]);
  const [left, setLeft] = createSignal(false);

  const doc = createMemo(() => {
    const token = `html-${++runs}`;
    return { token, ...buildSrcdoc({ html: html(), css: css(), js: ranJs(), token }) };
  });

  // Every new document starts with a clean console.
  createEffect(on(doc, () => {
    setLog([]);
    setLeft(false);
  }));

  const run = () => setRanJs(js());

  function onKey(e: KeyboardEvent) {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      e.preventDefault();
      run();
    }
  }

  const area = 'box-border block w-full rounded border border-border bg-surface p-3 font-mono text-sm text-fg';
  const stale = () => js() !== ranJs();

  return (
    <main class="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <ToolHero title={copy.heroTitle} tool="html-playground" preview={HtmlPlaygroundPreview}>
        {copy.heroNote}
      </ToolHero>

      <div class="mt-8 grid gap-6 lg:grid-cols-2" onKeyDown={onKey}>
        <section class="min-w-0 space-y-4" aria-label="Code">
          <div>
            <label class="mb-2 block text-sm font-medium" for="pg-html">HTML</label>
            <textarea id="pg-html" rows="8" spellcheck={false} value={html()} onInput={(e) => setHtml(e.currentTarget.value)} class={area} />
          </div>
          <div>
            <label class="mb-2 block text-sm font-medium" for="pg-css">CSS</label>
            <textarea id="pg-css" rows="6" spellcheck={false} value={css()} onInput={(e) => setCss(e.currentTarget.value)} class={area} />
          </div>
          <div>
            <label class="mb-2 block text-sm font-medium" for="pg-js">JavaScript</label>
            <textarea id="pg-js" rows="8" spellcheck={false} value={js()} onInput={(e) => setJs(e.currentTarget.value)} class={area} />
            <div class="mt-2 flex flex-wrap items-center gap-3">
              <Button onClick={run} aria-keyshortcuts="Control+Enter Meta+Enter">Run script</Button>
              <span class="text-xs text-muted" role="status">
                {stale() ? 'The script has changed. Press Run (or Ctrl+Enter) to run it.' : 'HTML and CSS update as you type.'}
              </span>
            </div>
          </div>
        </section>

        <section class="min-w-0 space-y-4" aria-label="Result">
          <div>
            <p class="mb-2 text-sm font-medium">Preview</p>
            <SandboxFrame
              srcdoc={doc().html}
              token={doc().token}
              sandbox={SANDBOX_FLAGS.playground}
              title="Your page, running in a sandbox"
              class="h-96 w-full rounded border border-border bg-bg"
              onConsole={(e) => setLog((all) => (e.level === 'clear' ? [] : [...all, e].slice(-500)))}
              onLeft={() => setLeft(true)}
            />
            <Show when={left()}>
              <p class="mt-2 rounded border border-danger bg-danger-soft p-3 text-sm text-fg" role="alert">
                The code tried to load another page into the preview, so it was stopped. Links and redirects cannot leave the sandbox.
              </p>
            </Show>
          </div>
          <div>
            <div class="mb-2 flex items-center gap-3">
              <p class="m-0 text-sm font-medium">Console</p>
              <Button variant="outline" color="neutral" size="sm" onClick={() => setLog([])} disabled={log().length === 0}>
                Clear
              </Button>
            </div>
            <ol class="m-0 max-h-60 list-none space-y-1 overflow-auto rounded border border-border bg-surface p-2 font-mono text-xs text-fg" aria-live="polite">
              <Show when={log().length > 0} fallback={<li class="text-muted">console.log output appears here.</li>}>
                <For each={log()}>
                  {(e) => (
                    <li class={`whitespace-pre-wrap break-words rounded border px-2 py-1 ${LEVEL_CLASS[e.level] ?? 'border-transparent'}`}>{e.text}</li>
                  )}
                </For>
              </Show>
            </ol>
          </div>
        </section>
      </div>

      <ToolContent route="html-playground" copy={copy} />
    </main>
  );
}
