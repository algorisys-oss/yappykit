import { createMemo, createSignal, For, Show } from 'solid-js';
import { Button, SegmentedControl } from '../../lib/zen';
import ToolHero from '../../components/ToolHero';
import { download } from '../../components/DesignControls';
import { Preview } from '../previews/text-redactor';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { ALL_KINDS, parseWords, redactText, type FoundKind, type MaskStyle, type PiiKind, type Redaction } from '@core/text/redact-text';
import copy from '../../catalogue/text-redactor/copy';

const KIND_LABEL: Record<FoundKind, string> = {
  email: 'Email addresses',
  phone: 'Phone numbers',
  card: 'Card numbers',
  iban: 'IBANs',
  ip: 'IP addresses',
  custom: 'Your words',
};
const ROW_LABEL: Record<FoundKind, string> = {
  email: 'Email',
  phone: 'Phone',
  card: 'Card',
  iban: 'IBAN',
  ip: 'IP',
  custom: 'Word',
};

const box = 'h-48 box-border w-full rounded border border-border bg-surface p-3 font-mono text-sm text-fg';

/**
 * Text Redactor (English only; see src/catalogue). Runs on the page as you
 * type: redact-text caps the input so the worst case stays well under a second.
 */
export default function Tool() {
  useSeo('text-redactor', copy);
  const [input, setInput] = createSignal('');
  const [kinds, setKinds] = createSignal<PiiKind[]>([...ALL_KINDS]);
  const [words, setWords] = createSignal('');
  const [mask, setMask] = createSignal<MaskStyle>('label');
  const [copied, setCopied] = createSignal(false);

  const result = createMemo((): { r: Redaction | null; error: string } => {
    if (!input()) return { r: null, error: '' };
    try {
      return { r: redactText(input(), { kinds: kinds(), words: parseWords(words()), mask: mask() }), error: '' };
    } catch (err) {
      return { r: null, error: err instanceof Error ? err.message : 'This text could not be redacted.' };
    }
  });

  const toggle = (k: PiiKind, on: boolean) => setKinds((cur) => (on ? [...cur, k] : cur.filter((x) => x !== k)));

  const summary = () => {
    const r = result().r;
    if (!r) return '';
    if (r.total === 0) return 'Nothing matched. Check the kinds above, or add the names and words you want hidden.';
    const per = new Map<FoundKind, number>();
    for (const f of r.found) per.set(f.kind, (per.get(f.kind) ?? 0) + f.count);
    const parts = [...per].map(([k, n]) => `${n} ${n === 1 ? ROW_LABEL[k].toLowerCase() : KIND_LABEL[k].toLowerCase()}`);
    return `${r.total} ${r.total === 1 ? 'item' : 'items'} removed: ${parts.join(', ')}.`;
  };

  async function copyResult() {
    await navigator.clipboard.writeText(result().r?.text ?? '');
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="text-redactor" preview={Preview}>
        {copy.heroNote}
      </ToolHero>

      <div class="mt-8 space-y-5">
        <fieldset>
          <legend class="mb-2 text-sm font-medium">Find and hide</legend>
          <div class="flex flex-wrap gap-x-5 gap-y-2">
            <For each={ALL_KINDS}>
              {(k) => (
                <label class="flex min-h-11 items-center gap-2 text-sm text-fg">
                  <input type="checkbox" checked={kinds().includes(k)} onChange={(e) => toggle(k, e.currentTarget.checked)} />
                  {KIND_LABEL[k]}
                </label>
              )}
            </For>
          </div>
        </fieldset>

        <div>
          <label class="mb-2 block text-sm font-medium" for="text-redactor-words">
            Also hide these words
          </label>
          <input
            id="text-redactor-words"
            type="text"
            placeholder="Jane Roe, Acme Ltd, Project Falcon"
            value={words()}
            onInput={(e) => setWords(e.currentTarget.value)}
            aria-describedby="text-redactor-words-hint"
            class="min-h-11 box-border w-full rounded border border-border bg-bg px-3 text-sm text-fg"
          />
          <p id="text-redactor-words-hint" class="mt-1 text-xs text-muted">
            Separate with commas. Whole words only, capitals ignored.
          </p>
        </div>

        <div class="flex flex-wrap items-center gap-3">
          <span class="text-sm font-medium" aria-hidden="true">Replace with</span>
          <SegmentedControl
            aria-label="Replace with"
            options={[
              { value: 'label' as MaskStyle, label: '[EMAIL] labels' },
              { value: 'block', label: '████ blocks' },
              { value: 'stars', label: '**** stars' },
            ]}
            value={mask()}
            onChange={setMask}
          />
        </div>

        <div>
          <label class="mb-2 block text-sm font-medium" for="text-redactor-input">
            Text
          </label>
          <textarea
            id="text-redactor-input"
            value={input()}
            placeholder={'Hi, this is Jane Roe. Reach me at jane@example.com or +44 20 7946 0958.'}
            onInput={(e) => {
              setInput(e.currentTarget.value);
              setCopied(false);
            }}
            spellcheck={false}
            class={box}
          />
          <Show when={result().error}>
            <p class="mt-2 rounded border border-danger bg-danger-soft p-3 text-sm text-fg" role="alert">{result().error}</p>
          </Show>
        </div>

        <div>
          <label class="mb-2 block text-sm font-medium" for="text-redactor-output">
            Redacted text
          </label>
          <textarea id="text-redactor-output" readOnly value={result().r?.text ?? ''} class={box} />
          <Show when={summary()}>
            <p class="mt-1 text-sm text-fg" role="status">{summary()}</p>
          </Show>
        </div>

        <div class="flex flex-wrap gap-2">
          <Button onClick={() => void copyResult()} disabled={!result().r}>
            {copied() ? 'Copied' : 'Copy result'}
          </Button>
          <button
            type="button"
            onClick={() => download(result().r?.text ?? '', 'redacted.txt')}
            disabled={!result().r}
            class="inline-flex items-center rounded border border-border bg-transparent px-4 py-2 text-sm font-medium text-fg transition hover:border-accent disabled:cursor-not-allowed disabled:opacity-50"
          >
            Download .txt
          </button>
        </div>

        <Show when={(result().r?.found.length ?? 0) > 0}>
          <div>
            <h2 class="mb-2 text-sm font-semibold text-fg">What was removed</h2>
            <div class="max-h-72 overflow-auto rounded border border-border">
              <table class="w-full text-sm">
                <thead class="bg-surface text-left text-xs text-muted">
                  <tr>
                    <th class="px-3 py-2 font-medium">Kind</th>
                    <th class="px-3 py-2 font-medium">Found</th>
                    <th class="px-3 py-2 text-right font-medium">Times</th>
                  </tr>
                </thead>
                <tbody>
                  <For each={result().r!.found}>
                    {(f) => (
                      <tr class="border-t border-border">
                        <td class="whitespace-nowrap px-3 py-2 text-muted">{ROW_LABEL[f.kind]}</td>
                        <td class="break-all px-3 py-2 font-mono text-fg">{f.value}</td>
                        <td class="px-3 py-2 text-right tabular-nums text-fg">{f.count}</td>
                      </tr>
                    )}
                  </For>
                </tbody>
              </table>
            </div>
            <p class="mt-1 text-xs text-muted">This list stays on this page. Read the result once before you share it: names in prose are only found if you add them above.</p>
          </div>
        </Show>
      </div>
      <ToolContent route="text-redactor" copy={copy} />
    </main>
  );
}
