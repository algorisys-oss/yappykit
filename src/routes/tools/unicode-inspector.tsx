import { createMemo, createSignal, For, Show } from 'solid-js';
import { SegmentedControl } from '../../lib/zen';
import ToolHero from '../../components/ToolHero';
import { UnicodeInspectorPreview } from '../text-previews';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { fromCodePoints, inspectText, textStats, type CodePointInfo } from '@core/text/unicode-inspect';
import copy from '../../catalogue/unicode-inspector/copy';

type Mode = 'text' | 'codes';

/** Past this many characters the table stops; the counts and copy lines still cover all of them. */
const MAX_ROWS = 2000;

const n = (v: number) => v.toLocaleString('en');

/** Characters that draw nothing, shown by name in the table instead. */
const UNSEEN = /^[\p{C}\p{Z}]$/u;

/** Unicode Character Inspector, and code points back to text (English only; see src/catalogue). */
export default function Tool() {
  useSeo('unicode-inspector', copy);
  const [mode, setMode] = createSignal<Mode>('text');
  const [input, setInput] = createSignal('');
  const [copied, setCopied] = createSignal<string | null>(null);

  const decoded = createMemo((): { text: string; error: string } => {
    if (mode() === 'text') return { text: input(), error: '' };
    try {
      return { text: fromCodePoints(input()), error: '' };
    } catch (err) {
      return { text: '', error: err instanceof Error ? err.message : 'These are not code points.' };
    }
  });

  const rows = createMemo((): CodePointInfo[] => inspectText(decoded().text));

  // Intl.Segmenter is what counts graphemes; a browser without it still gets the other three counts.
  const hasSegmenter = typeof Intl !== 'undefined' && 'Segmenter' in Intl;
  const stats = createMemo(() => {
    const t = decoded().text;
    if (hasSegmenter) return textStats(t);
    return { graphemes: null, codePoints: [...t].length, utf16: t.length, utf8: new TextEncoder().encode(t).length };
  });

  const lines = createMemo(() => {
    const r = rows();
    return [
      { label: 'Code points', value: r.map((c) => c.codePoint).join(' ') },
      { label: 'Decimal codes', value: r.map((c) => c.decimal).join(' ') },
      { label: 'UTF-8 bytes (hex)', value: r.map((c) => c.utf8).join(' ') },
      { label: 'UTF-16 units (hex)', value: r.map((c) => c.utf16).join(' ') },
    ];
  });

  async function copyText(key: string, text: string) {
    await navigator.clipboard.writeText(text);
    setCopied(key);
    setTimeout(() => setCopied((k) => (k === key ? null : k)), 1500);
  }

  const copyButton =
    'inline-flex min-h-11 shrink-0 items-center rounded border border-border bg-transparent px-3 text-sm font-medium text-fg transition hover:border-accent';

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="unicode-inspector" preview={UnicodeInspectorPreview}>
        {copy.heroNote}
      </ToolHero>

      <div class="mt-8 space-y-6">
        <SegmentedControl
          aria-label="What you have"
          options={[
            { value: 'text', label: 'Text' },
            { value: 'codes', label: 'Code points or ASCII codes' },
          ]}
          value={mode()}
          onChange={(m) => {
            setMode(m);
            setCopied(null);
          }}
        />

        <div>
          <label class="mb-2 block text-sm font-medium" for="unicode-input">
            {mode() === 'text' ? 'Text' : 'Codes'}
          </label>
          <textarea
            id="unicode-input"
            value={input()}
            onInput={(e) => setInput(e.currentTarget.value)}
            placeholder={mode() === 'text' ? 'café 👍' : 'U+0063 U+0061 0x66 233 &#128077;'}
            spellcheck={false}
            aria-invalid={decoded().error ? 'true' : undefined}
            aria-describedby={decoded().error ? 'unicode-error' : undefined}
            class={`box-border h-28 w-full rounded border bg-surface p-3 font-mono text-sm text-fg ${decoded().error ? 'border-danger' : 'border-border'}`}
          />
          <Show when={decoded().error}>
            <p id="unicode-error" class="mt-2 rounded border border-danger bg-danger-soft p-3 text-sm text-fg" role="alert">
              {decoded().error}
            </p>
          </Show>
        </div>

        <Show when={rows().length > 0}>
          <Show when={mode() === 'codes'}>
            <div>
              <div class="mb-2 flex items-center justify-between gap-3">
                <span class="text-sm font-medium">Text</span>
                <button type="button" class={copyButton} onClick={() => void copyText('text', decoded().text)}>
                  {copied() === 'text' ? 'Copied' : 'Copy'}
                </button>
              </div>
              <p class="m-0 whitespace-pre-wrap break-all rounded border border-border bg-bg p-3 text-lg text-fg">{decoded().text}</p>
            </div>
          </Show>

          <dl class="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <For
              each={[
                { label: 'Characters you see', value: stats().graphemes },
                { label: 'Code points', value: stats().codePoints },
                { label: 'UTF-16 units (.length)', value: stats().utf16 },
                { label: 'UTF-8 bytes', value: stats().utf8 },
              ]}
            >
              {(s) => (
                <div class="rounded border border-border p-3">
                  <dt class="text-xs text-muted">{s.label}</dt>
                  <dd class="m-0 font-mono text-lg font-bold text-fg">{s.value === null ? 'n/a' : n(s.value)}</dd>
                </div>
              )}
            </For>
          </dl>
          <Show when={!hasSegmenter}>
            <p class="text-xs text-muted">This browser cannot split text into the characters you see (it lacks Intl.Segmenter), so that count is missing.</p>
          </Show>

          <div class="overflow-x-auto rounded border border-border">
            <table class="w-full border-collapse text-left text-sm">
              <thead class="bg-surface text-xs text-muted">
                <tr>
                  <th class="px-3 py-2 font-medium">Char</th>
                  <th class="px-3 py-2 font-medium">Code point</th>
                  <th class="px-3 py-2 font-medium">Name</th>
                  <th class="px-3 py-2 font-medium">Category</th>
                  <th class="px-3 py-2 font-medium">UTF-8</th>
                  <th class="px-3 py-2 font-medium">UTF-16</th>
                </tr>
              </thead>
              <tbody>
                <For each={rows().slice(0, MAX_ROWS)}>
                  {(r) => (
                    <tr class="border-t border-border align-top">
                      <td class="px-3 py-2 text-lg text-fg">
                        <Show when={!UNSEEN.test(r.char)} fallback={<span class="text-xs text-muted">(unseen)</span>}>
                          {r.char}
                        </Show>
                      </td>
                      <td class="whitespace-nowrap px-3 py-2 font-mono text-fg">
                        {r.codePoint}
                        <span class="block text-xs text-muted">{r.decimal}</span>
                      </td>
                      <td class="px-3 py-2 text-fg">{r.name ?? <span class="text-muted">Not in the short list</span>}</td>
                      <td class="px-3 py-2 text-muted">{r.category}</td>
                      <td class="whitespace-nowrap px-3 py-2 font-mono text-fg">{r.utf8}</td>
                      <td class="whitespace-nowrap px-3 py-2 font-mono text-fg">{r.utf16}</td>
                    </tr>
                  )}
                </For>
              </tbody>
            </table>
          </div>
          <Show when={rows().length > MAX_ROWS}>
            <p class="text-xs text-muted">
              The table shows the first {n(MAX_ROWS)} of {n(rows().length)} code points. The counts and the lines below cover all of them.
            </p>
          </Show>

          <dl class="divide-y divide-border rounded border border-border">
            <For each={lines()}>
              {(l) => (
                <div class="flex items-start gap-3 px-3 py-2">
                  <div class="min-w-0 flex-1">
                    <dt class="text-sm text-muted">{l.label}</dt>
                    <dd class="m-0 max-h-24 overflow-auto break-all font-mono text-sm text-fg">{l.value}</dd>
                  </div>
                  <button type="button" class={copyButton} aria-label={`Copy ${l.label}`} onClick={() => void copyText(l.label, l.value)}>
                    {copied() === l.label ? 'Copied' : 'Copy'}
                  </button>
                </div>
              )}
            </For>
          </dl>
        </Show>
      </div>

      <ToolContent route="unicode-inspector" copy={copy} />
    </main>
  );
}
