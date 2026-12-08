import { createEffect, createSignal, For, on, onCleanup, Show } from 'solid-js';
import { Button } from '../../lib/zen';
import ToolHero from '../../components/ToolHero';
import { Gate } from '../../components/GenerateTool';
import { download } from '../../components/DesignControls';
import { Preview } from '../previews/har-sanitizer';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { usePasteFiles, anyFile } from '../../lib/paste';
import { ALL_RULES, DEFAULT_RULES, MIN_VALUE_CHARS, type FindingKind, type HarFinding, type HarRule } from '@core/har/sanitize';
import type { HarSanitizeMessage, HarSanitizeRequest } from '@core/har/sanitize.worker';
import copy from '../../catalogue/har-sanitizer/copy';

const RULE_LABEL: Record<HarRule, string> = {
  cookies: 'Cookies',
  auth: 'Auth and API key headers',
  fields: 'Tokens and passwords in URLs, forms and JSON',
  jwt: 'JWTs anywhere in the file',
  bodies: 'Every response body',
};
const KIND_LABEL: Record<FindingKind, string> = {
  header: 'Header',
  cookie: 'Cookie',
  field: 'Field',
  jwt: 'JWT',
  body: 'Response body',
  value: 'Your value',
};
const nameOf = (f: HarFinding) => f.name || (f.kind === 'jwt' ? 'in any text' : 'all of them');

const size = (n: number) => (n < 1024 ** 2 ? `${(n / 1024).toFixed(1)} KB` : `${(n / 1024 ** 2).toFixed(1)} MB`);

type Done = { blob: Blob; found: HarFinding[]; total: number; entries: number };

/**
 * HAR Sanitizer (English only; see src/catalogue). The file is parsed and
 * cleaned by a worker on this device; only the cleaned copy and a list of the
 * names removed come back to the page.
 */
export default function Tool() {
  useSeo('har-sanitizer', copy);
  const [file, setFile] = createSignal<File | null>(null);
  const [rules, setRules] = createSignal<HarRule[]>([...DEFAULT_RULES]);
  const [values, setValues] = createSignal('');
  const [busy, setBusy] = createSignal(false);
  const [result, setResult] = createSignal<Done | null>(null);
  const [error, setError] = createSignal('');
  const [dragging, setDragging] = createSignal(false);

  let worker: Worker | null = null;
  const stop = () => {
    worker?.terminate();
    worker = null;
  };
  onCleanup(stop);

  const parsedValues = () =>
    values()
      .split(',')
      .map((v) => v.trim())
      .filter(Boolean);

  // Any change to the file or the choices starts a fresh run and cancels the old one.
  createEffect(
    on([file, rules, values], ([f, r]) => {
      stop();
      setResult(null);
      setError('');
      if (!f) return;
      setBusy(true);
      const w = new Worker(new URL('../../core/har/sanitize.worker.ts', import.meta.url), { type: 'module' });
      worker = w;
      w.onmessage = (e: MessageEvent<HarSanitizeMessage>) => {
        if (worker !== w) return;
        const m = e.data;
        if (m.type === 'done') setResult({ blob: m.blob, found: m.found, total: m.total, entries: m.entries });
        else setError(m.message);
        setBusy(false);
        stop();
      };
      w.onerror = () => {
        if (worker !== w) return;
        setError('This browser could not clean the file.');
        setBusy(false);
        stop();
      };
      w.postMessage({ file: f, rules: r, values: parsedValues() } satisfies HarSanitizeRequest);
    }),
  );

  usePasteFiles(anyFile, (files) => setFile(files[0]!));

  const toggle = (k: HarRule, onOff: boolean) => setRules((cur) => (onOff ? ALL_RULES.filter((x) => x === k || cur.includes(x)) : cur.filter((x) => x !== k)));

  const shortValues = () => parsedValues().filter((v) => v.length < MIN_VALUE_CHARS);

  const summary = () => {
    const r = result();
    if (!r) return '';
    const reqs = `${r.entries} ${r.entries === 1 ? 'request' : 'requests'}`;
    if (r.total === 0) return `Nothing matched in ${reqs}. Check the choices above, or add your own values to hide.`;
    return `Removed ${r.total} ${r.total === 1 ? 'item' : 'items'} from ${reqs}.`;
  };

  const outName = () => (file()?.name ?? 'network.har').replace(/(\.har)?$/i, '.sanitized.har');

  return (
    <main
      class="mx-auto max-w-2xl px-6 py-12"
      onDragOver={(e) => {
        if (!e.dataTransfer?.types.includes('Files')) return;
        e.preventDefault();
        setDragging(true);
      }}
      onDragLeave={(e) => {
        if (e.relatedTarget === null) setDragging(false);
      }}
      onDrop={(e) => {
        const f = e.dataTransfer?.files[0];
        setDragging(false);
        if (!f) return;
        e.preventDefault();
        setFile(f);
      }}
    >
      <ToolHero title={copy.heroTitle} tool="har-sanitizer" preview={Preview}>
        {copy.heroNote}
      </ToolHero>
      <Gate tool="har-sanitizer">
        <div class="mt-8 space-y-6">
          <fieldset>
            <legend class="mb-2 text-sm font-medium">Remove</legend>
            <div class="flex flex-col gap-1">
              <For each={ALL_RULES}>
                {(k) => (
                  <label class="flex min-h-11 items-center gap-2 text-sm text-fg">
                    <input type="checkbox" checked={rules().includes(k)} onChange={(e) => toggle(k, e.currentTarget.checked)} />
                    {RULE_LABEL[k]}
                  </label>
                )}
              </For>
            </div>
          </fieldset>

          <div>
            <label class="mb-2 block text-sm font-medium" for="har-sanitizer-values">
              Also hide these values
            </label>
            <input
              id="har-sanitizer-values"
              type="text"
              placeholder="jane@example.com, acct_4821"
              value={values()}
              onChange={(e) => setValues(e.currentTarget.value)}
              aria-describedby="har-sanitizer-values-hint"
              class="min-h-11 box-border w-full rounded border border-border bg-bg px-3 text-sm text-fg"
            />
            <p id="har-sanitizer-values-hint" class="mt-1 text-xs text-muted">
              Separate with commas. Matched anywhere, capitals ignored. Press Enter to apply.
            </p>
            <Show when={shortValues().length > 0}>
              <p class="mt-1 text-xs text-fg" role="status">
                Skipped {shortValues().join(', ')}: values need at least {MIN_VALUE_CHARS} characters, or they would break URLs and IDs.
              </p>
            </Show>
          </div>

          <div class={`rounded border border-dashed p-4 ${dragging() ? 'border-accent bg-accent-soft' : 'border-border bg-surface'}`}>
            <label class="mb-2 block text-sm font-medium" for="har-sanitizer-file">
              HAR file
            </label>
            <input
              id="har-sanitizer-file"
              type="file"
              accept=".har,application/json"
              onChange={(e) => {
                const f = e.currentTarget.files?.[0];
                if (f) setFile(f);
              }}
              class="box-border block w-full cursor-pointer rounded border border-border bg-bg p-2 text-sm text-fg file:me-3 file:cursor-pointer file:rounded file:border-0 file:bg-accent file:px-3 file:py-1.5 file:text-accent-fg"
            />
            <p class="mt-2 text-xs text-muted">Or drop a file anywhere on this page, or paste one. It is read here and never uploaded.</p>
          </div>

          <Show when={file()}>
            {(f) => (
              <p class="text-sm text-muted">
                <span class="break-all font-medium text-fg">{f().name}</span> · {size(f().size)}
              </p>
            )}
          </Show>

          <Show when={busy()}>
            <p class="text-sm text-muted" role="status">
              Cleaning…
            </p>
          </Show>

          <Show when={error()}>
            <p class="rounded border border-danger bg-danger-soft p-3 text-sm text-fg" role="alert">
              {error()}
            </p>
          </Show>

          <Show when={result()}>
            {(r) => (
              <div class="space-y-4">
                <p class="text-sm text-fg" role="status">
                  {summary()}
                </p>
                <Button onClick={() => download(r().blob, outName())}>Download {outName()}</Button>
                <Show when={r().found.length > 0}>
                  <div>
                    <h2 class="mb-2 text-sm font-semibold text-fg">What was removed</h2>
                    <div class="max-h-72 overflow-auto rounded border border-border">
                      <table class="w-full text-sm">
                        <thead class="bg-surface text-left text-xs text-muted">
                          <tr>
                            <th class="px-3 py-2 font-medium">Kind</th>
                            <th class="px-3 py-2 font-medium">Name</th>
                            <th class="px-3 py-2 text-right font-medium">Times</th>
                          </tr>
                        </thead>
                        <tbody>
                          <For each={r().found}>
                            {(f) => (
                              <tr class="border-t border-border">
                                <td class="whitespace-nowrap px-3 py-2 text-muted">{KIND_LABEL[f.kind]}</td>
                                <td class="break-all px-3 py-2 font-mono text-fg">{nameOf(f)}</td>
                                <td class="px-3 py-2 text-right tabular-nums text-fg">{f.count}</td>
                              </tr>
                            )}
                          </For>
                        </tbody>
                      </table>
                    </div>
                    <p class="mt-1 text-xs text-muted">
                      This list shows names, never the secret values. Personal details inside response bodies, such as a name or an email, are kept unless you
                      list them above or remove every response body.
                    </p>
                  </div>
                </Show>
              </div>
            )}
          </Show>
        </div>
      </Gate>
      <ToolContent route="har-sanitizer" copy={copy} />
    </main>
  );
}
