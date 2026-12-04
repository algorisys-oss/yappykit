import { createSignal, For, Show } from 'solid-js';
import { Button } from '../../lib/zen';
import ToolHero from '../../components/ToolHero';
import SandboxFrame, { type ConsoleEntry } from '../../components/SandboxFrame';
import { JavascriptPlaygroundPreview } from '../playground-previews';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { buildSrcdoc, SANDBOX_FLAGS } from '@core/playground/srcdoc';
import copy from '../../catalogue/javascript-playground/copy';

const START = `const prices = [12.5, 8, 30];
const total = prices.reduce((sum, p) => sum + p, 0);
console.log('Total:', total);

// Top-level await works: the code runs as a module.
await new Promise((resolve) => setTimeout(resolve, 500));
console.log('Half a second later');
console.log({ items: prices.length, average: total / prices.length });`;

const LEVEL_CLASS: Record<string, string> = {
  error: 'border-danger bg-danger-soft',
  warn: 'border-warning bg-warning-soft',
};

let runs = 0;

/**
 * JavaScript Playground (English only; see src/catalogue).
 *
 * Code runs only when asked (Run, or Ctrl/Cmd+Enter), never as you type: a
 * half-typed loop would otherwise run mid-keystroke. It runs as a module in
 * an off-screen sandboxed frame (core/playground/srcdoc), and console output
 * comes back by postMessage. The frame is laid out off-screen rather than
 * display:none, so code that measures the DOM gets real sizes, not zeros.
 */
export default function Tool() {
  useSeo('javascript-playground', copy);
  const [code, setCode] = createSignal(START);
  const [doc, setDoc] = createSignal<{ html: string; token: string } | null>(null);
  const [log, setLog] = createSignal<ConsoleEntry[]>([]);

  function run() {
    const token = `js-${++runs}`;
    setLog([]);
    setDoc({ token, html: buildSrcdoc({ html: '', css: '', js: code(), token, module: true }).html });
  }

  function onKey(e: KeyboardEvent) {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      e.preventDefault();
      run();
    }
  }

  return (
    <main class="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <ToolHero title={copy.heroTitle} tool="javascript-playground" preview={JavascriptPlaygroundPreview}>
        {copy.heroNote}
      </ToolHero>

      <div class="mt-8 grid gap-6 lg:grid-cols-2">
        <section class="min-w-0" aria-label="Code">
          <label class="mb-2 block text-sm font-medium" for="js-code">JavaScript</label>
          <textarea
            id="js-code"
            rows="18"
            spellcheck={false}
            value={code()}
            onInput={(e) => setCode(e.currentTarget.value)}
            onKeyDown={onKey}
            class="box-border block w-full rounded border border-border bg-surface p-3 font-mono text-sm text-fg"
          />
          <div class="mt-3 flex flex-wrap items-center gap-3">
            <Button onClick={run} disabled={!code().trim()} aria-keyshortcuts="Control+Enter Meta+Enter">
              Run
            </Button>
            <span class="text-xs text-muted">Ctrl+Enter (Cmd+Enter on a Mac) also runs it.</span>
          </div>
        </section>

        <section class="min-w-0" aria-label="Console">
          <div class="mb-2 flex items-center gap-3">
            <p class="m-0 text-sm font-medium">Console</p>
            <Button variant="outline" color="neutral" size="sm" onClick={() => setLog([])} disabled={log().length === 0}>
              Clear
            </Button>
          </div>
          <ol class="m-0 min-h-60 max-h-[28rem] list-none space-y-1 overflow-auto rounded border border-border bg-surface p-2 font-mono text-xs text-fg" aria-live="polite">
            <Show
              when={log().length > 0}
              fallback={<li class="text-muted">{doc() ? 'No output yet.' : 'Press Run. console.log output appears here.'}</li>}
            >
              <For each={log()}>
                {(e) => (
                  <li class={`whitespace-pre-wrap break-words rounded border px-2 py-1 ${LEVEL_CLASS[e.level] ?? 'border-transparent'}`}>{e.text}</li>
                )}
              </For>
            </Show>
          </ol>
        </section>
      </div>

      <Show when={doc()}>
        {(d) => (
          // Off-screen, not display:none, so the frame's document has a real layout.
          <div class="pointer-events-none fixed -left-[9999px] top-0 h-40 w-80 overflow-hidden" aria-hidden="true">
            <SandboxFrame
              srcdoc={d().html}
              token={d().token}
              sandbox={SANDBOX_FLAGS.playground}
              title="JavaScript sandbox"
              class="h-40 w-80 border-0"
              onConsole={(e) => setLog((all) => (e.level === 'clear' ? [] : [...all, e].slice(-500)))}
              onLeft={() =>
                setLog((all) => [...all, { level: 'error', text: 'Stopped: the code tried to load another page. Navigation is blocked here.' }])
              }
            />
          </div>
        )}
      </Show>

      <ToolContent route="javascript-playground" copy={copy} />
    </main>
  );
}
