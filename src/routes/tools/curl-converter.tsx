import { createMemo, createSignal, For, Show } from 'solid-js';
import ToolHero from '../../components/ToolHero';
import CodeTargets from '../../components/CodeTargets';
import { CurlConverterPreview } from '../request-previews';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { CurlParseError, parseCurl, type ParsedCurl } from '@core/request/curl';
import copy from '../../catalogue/curl-converter/copy';

const EXAMPLE = `curl 'https://api.example.com/items?page=2' \\
  -H 'accept: application/json' \\
  -H 'authorization: Bearer abc123' \\
  -H 'content-type: application/json' \\
  --data-raw '{"name":"café"}' \\
  --compressed`;

/**
 * cURL Converter (English only; see src/catalogue). The command is parsed as
 * you type and never run. A command that cannot be read clears the code
 * rather than leaving code for the previous command beside it.
 */
export default function Tool() {
  useSeo('curl-converter', copy);
  const [input, setInput] = createSignal(EXAMPLE);

  const parsed = createMemo((): { result: ParsedCurl | null; error: string } => {
    if (input().trim() === '') return { result: null, error: '' };
    try {
      return { result: parseCurl(input()), error: '' };
    } catch (err) {
      if (err instanceof CurlParseError) return { result: null, error: err.message };
      throw err;
    }
  });

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="curl-converter" preview={CurlConverterPreview}>
        {copy.heroNote}
      </ToolHero>
      <div class="mt-8 space-y-8">
        <div>
          <label class="mb-2 block text-sm font-medium" for="curl-input">
            cURL command
          </label>
          <textarea
            id="curl-input"
            spellcheck={false}
            wrap="off"
            placeholder="curl 'https://api.example.com/items' -H 'Accept: application/json'"
            aria-invalid={parsed().error ? 'true' : undefined}
            aria-describedby={parsed().error ? 'curl-error' : undefined}
            class={`box-border h-40 w-full rounded border bg-surface p-3 font-mono text-sm text-fg ${parsed().error ? 'border-danger' : 'border-border'}`}
            value={input()}
            onInput={(e) => setInput(e.currentTarget.value)}
          />
          <Show when={parsed().error}>
            <p id="curl-error" class="mt-2 rounded border border-danger bg-danger-soft p-3 text-sm text-fg" role="alert">
              {parsed().error}
            </p>
          </Show>
          <Show when={input().trim() === ''}>
            <p class="mt-2 text-sm text-muted">Paste a command that starts with curl.</p>
          </Show>
          <Show when={parsed().result?.warnings.length}>
            <div class="mt-2 rounded border border-warning bg-warning-soft p-3 text-sm text-fg" role="status">
              <p class="font-medium">Notes on this command</p>
              <ul class="mt-1 list-disc space-y-1 ps-5">
                <For each={parsed().result!.warnings}>{(w) => <li>{w}</li>}</For>
              </ul>
            </div>
          </Show>
        </div>
        <Show when={parsed().result}>
          {(r) => (
            <section>
              <h2 class="mb-1 text-base font-bold">Code</h2>
              <p class="mb-3 font-mono text-sm text-muted break-all">
                {r().request.method} {r().request.url}
              </p>
              <CodeTargets id="curl" request={r().request} initial="fetch" />
            </section>
          )}
        </Show>
      </div>
      <ToolContent route="curl-converter" copy={copy} />
    </main>
  );
}
