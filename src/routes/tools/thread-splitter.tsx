import { createMemo, createSignal, For, Show } from 'solid-js';
import { Button } from '../../lib/zen';
import ToolHero from '../../components/ToolHero';
import { copyText, downloadText, secondaryButton } from '../../components/ScanTool';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { graphemeLength, networkById } from '@core/social/networks';
import { MIN_THREAD_LIMIT, splitThread, type Numbering } from '@core/social/thread';
import { Preview } from '../previews/thread-splitter';
import copy from '../../catalogue/thread-splitter/copy';

const n = (v: number) => v.toLocaleString('en');

// The networks people post threads on, each counted its own way.
const TARGETS = ['x', 'threads', 'bluesky', 'mastodon'] as const;
type Target = (typeof TARGETS)[number] | 'custom';

const selectClass = 'box-border min-h-11 rounded border border-border bg-bg px-3 text-sm text-fg';

/** Thread Splitter (English only; see src/catalogue). */
export default function Tool() {
  useSeo('thread-splitter', copy);
  const [text, setText] = createSignal('');
  const [target, setTarget] = createSignal<Target>('x');
  const [custom, setCustom] = createSignal(1000);
  const [numbering, setNumbering] = createSignal<Numbering>('end');
  const [copied, setCopied] = createSignal<number | 'all' | null>(null);

  const rule = createMemo(() => {
    const t = target();
    if (t === 'custom') return { name: 'your limit', limit: custom(), count: graphemeLength };
    const net = networkById(t);
    return { name: net.name.replace(/ post$/, ''), limit: net.limit, count: net.count };
  });

  const result = createMemo((): { posts: string[]; error: string } => {
    const r = rule();
    try {
      return { posts: splitThread(text(), { limit: r.limit, count: r.count, numbering: numbering() }), error: '' };
    } catch (err) {
      return { posts: [], error: err instanceof Error ? err.message : 'Something went wrong splitting this text.' };
    }
  });

  const all = () => result().posts.join('\n\n');
  const mark = (which: number | 'all') => (v: boolean) => setCopied(v ? which : null);

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="thread-splitter" preview={Preview}>
        {copy.heroNote}
      </ToolHero>

      <div class="mt-8 space-y-5">
        <div class="flex flex-wrap items-end gap-x-6 gap-y-3">
          <div>
            <label class="mb-1 block text-sm font-medium" for="thread-splitter-network">
              Post to
            </label>
            <select
              id="thread-splitter-network"
              class={selectClass}
              value={target()}
              onChange={(e) => {
                setTarget(e.currentTarget.value as Target);
                setCopied(null);
              }}
            >
              <For each={TARGETS}>{(id) => <option value={id}>{`${networkById(id).name.replace(/ post$/, '')} (${n(networkById(id).limit)})`}</option>}</For>
              <option value="custom">Another limit</option>
            </select>
          </div>
          <Show when={target() === 'custom'}>
            <div>
              <label class="mb-1 block text-sm font-medium" for="thread-splitter-limit">
                Characters per post
              </label>
              <input
                id="thread-splitter-limit"
                type="number"
                inputMode="numeric"
                min={MIN_THREAD_LIMIT}
                step="1"
                value={custom()}
                onInput={(e) => setCustom(Math.floor(Number(e.currentTarget.value)))}
                class="box-border min-h-11 w-32 rounded border border-border bg-bg px-3 font-mono text-sm text-fg"
              />
            </div>
          </Show>
          <div>
            <label class="mb-1 block text-sm font-medium" for="thread-splitter-numbering">
              Numbering
            </label>
            <select
              id="thread-splitter-numbering"
              class={selectClass}
              value={numbering()}
              onChange={(e) => setNumbering(e.currentTarget.value as Numbering)}
            >
              <option value="end">At the end: "… 1/7"</option>
              <option value="start">At the start: "1/7 …"</option>
              <option value="none">None</option>
            </select>
          </div>
        </div>

        <div>
          <label class="mb-2 block text-sm font-medium" for="thread-splitter-input">
            Long text
          </label>
          <textarea
            id="thread-splitter-input"
            value={text()}
            placeholder="Paste the whole thing: a blog post, a long announcement, your notes."
            onInput={(e) => {
              setText(e.currentTarget.value);
              setCopied(null);
            }}
            aria-invalid={result().error ? 'true' : undefined}
            aria-describedby={result().error ? 'thread-splitter-error' : undefined}
            class={`box-border h-56 w-full rounded border bg-surface p-3 font-sans text-base text-fg ${result().error ? 'border-danger' : 'border-border'}`}
          />
          <Show when={result().error}>
            <p id="thread-splitter-error" class="mt-2 rounded border border-danger bg-danger-soft p-3 text-sm text-fg" role="alert">
              {result().error}
            </p>
          </Show>
          <p class="mt-1 text-xs text-muted">Split in this browser as you type. Nothing is uploaded.</p>
        </div>

        <Show when={result().posts.length > 0}>
          <section aria-labelledby="thread-splitter-result">
            <div class="mb-2 flex flex-wrap items-center justify-between gap-3">
              <h2 id="thread-splitter-result" class="m-0 text-base font-bold" aria-live="polite">
                {result().posts.length === 1
                  ? `Fits in one post on ${rule().name}`
                  : `${n(result().posts.length)} posts for ${rule().name}, each within ${n(rule().limit)}`}
              </h2>
              <div class="flex flex-wrap gap-2">
                <Button onClick={() => void copyText(all(), mark('all'))}>{copied() === 'all' ? 'Copied' : 'Copy all'}</Button>
                <button type="button" class={secondaryButton} onClick={() => downloadText(all(), 'thread.txt')}>
                  Download .txt
                </button>
              </div>
            </div>
            <ol class="m-0 list-none space-y-3 p-0">
              <For each={result().posts}>
                {(post, i) => {
                  const used = () => rule().count(post);
                  return (
                    <li class="rounded border border-border bg-bg p-3">
                      <p class="m-0 whitespace-pre-wrap break-words text-sm text-fg">{post}</p>
                      <div class="mt-2 flex flex-wrap items-center justify-between gap-2">
                        <span class={`font-mono text-xs ${used() > rule().limit ? 'font-bold text-danger' : 'text-muted'}`}>
                          {n(used())} / {n(rule().limit)}
                          {used() > rule().limit ? ' (one character too heavy to split)' : ''}
                        </span>
                        <button type="button" class={secondaryButton} onClick={() => void copyText(post, mark(i()))}>
                          {copied() === i() ? 'Copied' : `Copy post ${i() + 1}`}
                        </button>
                      </div>
                    </li>
                  );
                }}
              </For>
            </ol>
          </section>
        </Show>
      </div>

      <ToolContent route="thread-splitter" copy={copy} />
    </main>
  );
}
