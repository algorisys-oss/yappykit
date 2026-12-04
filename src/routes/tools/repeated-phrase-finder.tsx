import { createSignal, For, Show } from 'solid-js';
import ToolHero from '../../components/ToolHero';
import { createScan, n, ScanError, ScanGate, textareaClass } from '../../components/ScanTool';
import { Preview } from '../previews/repeated-phrase-finder';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import copy from '../../catalogue/repeated-phrase-finder/copy';

const th = 'px-3 py-2 text-start font-medium text-muted';
const td = 'px-3 py-2 text-fg';

/** Repeated Phrase Finder (English only; see src/catalogue). */
export default function Tool() {
  useSeo('repeated-phrase-finder', copy);
  const [input, setInput] = createSignal('');
  const [minWords, setMinWords] = createSignal(3);

  const view = createScan(() =>
    input().trim() === '' ? null : { job: 'phrases', text: input(), minWords: minWords() },
  );
  const done = () => {
    const v = view();
    return v.kind === 'done' && v.result.job === 'phrases' ? v.result : null;
  };

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="repeated-phrase-finder" preview={Preview}>
        {copy.heroNote}
      </ToolHero>
      <ScanGate tool="repeated-phrase-finder">
        <div class="mt-8 space-y-5">
          <div>
            <label class="mb-2 block text-sm font-medium" for="phrase-input">
              Text to check
            </label>
            <textarea
              id="phrase-input"
              value={input()}
              placeholder="Paste a draft, a speech or a set of product descriptions"
              onInput={(e) => setInput(e.currentTarget.value)}
              class={textareaClass}
            />
          </div>

          <div class="flex flex-wrap items-center gap-3">
            <label class="text-sm font-medium" for="phrase-min">
              Shortest phrase
            </label>
            <select
              id="phrase-min"
              value={String(minWords())}
              onChange={(e) => setMinWords(Number(e.currentTarget.value))}
              class="min-h-11 rounded border border-border bg-bg px-2 text-sm text-fg"
            >
              <For each={[2, 3, 4, 5]}>{(k) => <option value={String(k)}>{k} words</option>}</For>
            </select>
          </div>

          <ScanError view={view()} />

          <Show when={done()}>
            {(r) => (
              <div class="space-y-2">
                <p class="m-0 text-sm text-fg" role="status">
                  {r().total === 0
                    ? 'No phrase of that length is used more than once.'
                    : `${n(r().total)} repeated ${r().total === 1 ? 'phrase' : 'phrases'}.` +
                      (r().total > r().phrases.length ? ` The ${n(r().phrases.length)} used most are listed.` : '')}
                </p>
                <Show when={r().phrases.length > 0}>
                  <div class="overflow-x-auto rounded border border-border">
                    <table class="w-full text-sm">
                      <thead>
                        <tr class="border-b border-border bg-surface">
                          <th class={th}>Phrase</th>
                          <th class={`${th} text-end`}>Words</th>
                          <th class={`${th} text-end`}>Times used</th>
                        </tr>
                      </thead>
                      <tbody>
                        <For each={r().phrases}>
                          {(p) => (
                            <tr class="border-b border-border last:border-0">
                              <td class={td}>{p.phrase}</td>
                              <td class={`${td} text-end tabular-nums text-muted`}>{p.words}</td>
                              <td class={`${td} text-end tabular-nums`}>{n(p.count)}</td>
                            </tr>
                          )}
                        </For>
                      </tbody>
                    </table>
                  </div>
                </Show>
              </div>
            )}
          </Show>
        </div>
      </ScanGate>
      <ToolContent route="repeated-phrase-finder" copy={copy} />
    </main>
  );
}
