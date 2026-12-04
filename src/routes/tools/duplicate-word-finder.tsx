import { createSignal, For, Show } from 'solid-js';
import ToolHero from '../../components/ToolHero';
import { createScan, n, ScanError, ScanGate, textareaClass } from '../../components/ScanTool';
import { Preview } from '../previews/duplicate-word-finder';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import copy from '../../catalogue/duplicate-word-finder/copy';

const th = 'px-3 py-2 text-start font-medium text-muted';
const td = 'px-3 py-2 text-fg';

/** Duplicate Word Finder (English only; see src/catalogue). */
export default function Tool() {
  useSeo('duplicate-word-finder', copy);
  const [input, setInput] = createSignal('');
  const [skipCommon, setSkipCommon] = createSignal(true);

  const view = createScan(() => (input().trim() === '' ? null : { job: 'words', text: input(), skipCommon: skipCommon() }));
  const done = () => {
    const v = view();
    return v.kind === 'done' && v.result.job === 'words' ? v.result : null;
  };

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="duplicate-word-finder" preview={Preview}>
        {copy.heroNote}
      </ToolHero>
      <ScanGate tool="duplicate-word-finder">
        <div class="mt-8 space-y-5">
          <div>
            <label class="mb-2 block text-sm font-medium" for="dup-input">
              Text to check
            </label>
            <textarea
              id="dup-input"
              value={input()}
              placeholder="Paste a draft, an essay or an email"
              onInput={(e) => setInput(e.currentTarget.value)}
              class={textareaClass}
            />
          </div>

          <ScanError view={view()} />

          <Show when={done()}>
            {(r) => (
              <div class="space-y-6">
                <section>
                  <h2 class="mb-2 text-base font-semibold">Doubled words</h2>
                  <p class="m-0 text-sm text-fg" role="status">
                    {r().doubled.length === 0
                      ? `No doubled words in ${n(r().words)} words.`
                      : `${n(r().doubled.length)} doubled ${r().doubled.length === 1 ? 'word' : 'words'} in ${n(r().words)} words.`}
                  </p>
                  <Show when={r().doubled.length > 0}>
                    <div class="mt-2 overflow-x-auto rounded border border-border">
                      <table class="w-full text-sm">
                        <thead>
                          <tr class="border-b border-border bg-surface">
                            <th class={th}>Where</th>
                            <th class={th}>As written</th>
                          </tr>
                        </thead>
                        <tbody>
                          <For each={r().doubled}>
                            {(d) => (
                              <tr class="border-b border-border last:border-0">
                                <td class={`${td} text-muted`}>Line {d.line}</td>
                                <td class={`${td} font-mono`}>{d.text.replace(/\s+/g, ' ')}</td>
                              </tr>
                            )}
                          </For>
                        </tbody>
                      </table>
                    </div>
                  </Show>
                </section>

                <section>
                  <div class="mb-2 flex flex-wrap items-baseline justify-between gap-2">
                    <h2 class="m-0 text-base font-semibold">Most repeated words</h2>
                    <label class="inline-flex min-h-11 cursor-pointer items-center gap-2 text-sm text-fg">
                      <input type="checkbox" checked={skipCommon()} onChange={(e) => setSkipCommon(e.currentTarget.checked)} />
                      Leave out common words (the, and, of)
                    </label>
                  </div>
                  <Show
                    when={r().top.length > 0}
                    fallback={<p class="m-0 text-sm text-muted">No word is used more than once.</p>}
                  >
                    <div class="overflow-x-auto rounded border border-border">
                      <table class="w-full text-sm">
                        <thead>
                          <tr class="border-b border-border bg-surface">
                            <th class={th}>Word</th>
                            <th class={`${th} text-end`}>Times used</th>
                          </tr>
                        </thead>
                        <tbody>
                          <For each={r().top}>
                            {(w) => (
                              <tr class="border-b border-border last:border-0">
                                <td class={td}>{w.word}</td>
                                <td class={`${td} text-end tabular-nums`}>{n(w.count)}</td>
                              </tr>
                            )}
                          </For>
                        </tbody>
                      </table>
                    </div>
                  </Show>
                </section>
              </div>
            )}
          </Show>
        </div>
      </ScanGate>
      <ToolContent route="duplicate-word-finder" copy={copy} />
    </main>
  );
}
