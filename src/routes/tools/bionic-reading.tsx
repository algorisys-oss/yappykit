import { createMemo, createSignal, For, Show } from 'solid-js';
import { Button } from '../../lib/zen';
import ToolHero from '../../components/ToolHero';
import ToolContent from '../tool-content';
import { Pills } from '../../components/ImageGeometryShell';
import { Preview } from '../previews/bionic-reading';
import { useSeo } from '../../lib/seo';
import { bionicHtml, bionicMarkdown, bionicSegments, type Segment } from '@core/text/bionic';
import copy from '../../catalogue/bionic-reading/copy';

/**
 * Bionic-style reading converter (English only; see src/catalogue).
 *
 * Paste text, read it with the start of each word in bold, and take it away
 * as rich text (pastes bold into email and documents), HTML or Markdown.
 */

const STRENGTHS = [
  { value: '0.3', label: 'Light' },
  { value: '0.5', label: 'Medium' },
  { value: '0.7', label: 'Strong' },
] as const;
type Strength = (typeof STRENGTHS)[number]['value'];

const SAMPLE =
  'Reading with the start of each word in bold gives your eye a place to land. Your brain fills in the rest of the word from the first few letters, so some people find they read faster and lose their place less often. Try it on a page you know, and switch it off if it gets in the way.';

export default function Tool() {
  useSeo('bionic-reading', copy);
  const [text, setText] = createSignal(SAMPLE);
  const [strength, setStrength] = createSignal<Strength>('0.5');
  const [copied, setCopied] = createSignal('');

  const result = createMemo((): { segs: Segment[]; error: string } => {
    try {
      return { segs: bionicSegments(text(), Number(strength())), error: '' };
    } catch (err) {
      return { segs: [], error: err instanceof Error ? err.message : 'This text could not be converted.' };
    }
  });

  async function copyAs(kind: 'rich' | 'html' | 'markdown') {
    const s = Number(strength());
    if (kind === 'rich') {
      const html = bionicHtml(text(), s);
      // Rich text pastes as bold in mail and word processors; the plain copy is the text unchanged.
      if (typeof ClipboardItem !== 'undefined' && navigator.clipboard.write) {
        await navigator.clipboard.write([new ClipboardItem({ 'text/html': new Blob([html], { type: 'text/html' }), 'text/plain': new Blob([text()], { type: 'text/plain' }) })]);
      } else {
        await navigator.clipboard.writeText(html);
      }
    } else {
      await navigator.clipboard.writeText(kind === 'html' ? bionicHtml(text(), s) : bionicMarkdown(text(), s));
    }
    setCopied(kind);
    setTimeout(() => setCopied(''), 1500);
  }

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="bionic-reading" preview={Preview}>
        {copy.heroNote}
      </ToolHero>
      <div class="mt-8 space-y-5">
        <div>
          <label class="mb-2 block text-sm font-medium" for="bionic-input">Your text</label>
          <textarea id="bionic-input" value={text()} onInput={(e) => setText(e.currentTarget.value)} class="box-border h-40 w-full rounded border border-border bg-surface p-3 text-sm text-fg" />
        </div>
        <Pills label="How much of each word is bold" options={STRENGTHS} value={strength()} onChange={setStrength} />
        <Show when={result().error}>
          <p class="m-0 rounded border border-danger bg-danger-soft p-3 text-sm text-fg" role="alert">{result().error}</p>
        </Show>
        <Show when={text().trim() && !result().error}>
          <div>
            <p class="mb-2 text-sm font-medium" id="bionic-out-label">Easier to read</p>
            {/* Bold carries the meaning here, so the reading view uses the body weight for the rest and 700 for the start. */}
            <div aria-labelledby="bionic-out-label" class="max-h-96 overflow-auto whitespace-pre-wrap break-words rounded border border-border bg-bg p-4 text-lg leading-relaxed text-fg" data-testid="bionic-output">
              <For each={result().segs}>{(s) => <>{s.bold ? <b class="font-bold">{s.bold}</b> : null}{s.rest}</>}</For>
            </div>
          </div>
          <div class="flex flex-wrap gap-2">
            <Button onClick={() => void copyAs('rich')}>{copied() === 'rich' ? 'Copied' : 'Copy with bold'}</Button>
            <button type="button" onClick={() => void copyAs('html')} class="inline-flex min-h-10 items-center rounded border border-border bg-transparent px-4 text-sm font-medium text-fg hover:border-accent">
              {copied() === 'html' ? 'Copied' : 'Copy HTML'}
            </button>
            <button type="button" onClick={() => void copyAs('markdown')} class="inline-flex min-h-10 items-center rounded border border-border bg-transparent px-4 text-sm font-medium text-fg hover:border-accent">
              {copied() === 'markdown' ? 'Copied' : 'Copy Markdown'}
            </button>
          </div>
          <p class="m-0 text-xs text-muted">Copy with bold pastes as formatted text into email, Word and Google Docs.</p>
        </Show>
      </div>
      <ToolContent route="bionic-reading" copy={copy} />
    </main>
  );
}
