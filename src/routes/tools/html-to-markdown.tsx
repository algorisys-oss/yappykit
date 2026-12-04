import { createSignal, onCleanup, onMount, Show } from 'solid-js';
import ToolHero from '../../components/ToolHero';
import TransformTool from '../../components/TransformTool';
import { Preview } from '../previews/html-to-markdown';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { checkHtmlSize, htmlToMarkdown } from '@core/markdown/from-html';
import copy from '../../catalogue/html-to-markdown/copy';

/**
 * HTML to Markdown (English only; see src/catalogue).
 *
 * DOMParser builds an inert document (no script runs, nothing loads), and
 * core/markdown/from-html walks it. Both are linear, so this runs on the main
 * thread under the cap in checkHtmlSize.
 */
function convert(html: string): string {
  checkHtmlSize(html);
  const md = htmlToMarkdown(new DOMParser().parseFromString(html, 'text/html').body);
  if (!md) throw new Error('There is no text in this HTML to convert.');
  return md;
}

export default function Tool() {
  useSeo('html-to-markdown', copy);
  const [pastedRich, setPastedRich] = createSignal(false);

  // Copying part of a web page puts its HTML on the clipboard next to the plain
  // text. Pasting here takes the HTML, so the links and headings survive.
  onMount(() => {
    const input = document.getElementById('html-to-markdown-input') as HTMLTextAreaElement | null;
    if (!input) return;
    const onPaste = (e: ClipboardEvent) => {
      const html = e.clipboardData?.getData('text/html');
      if (!html) {
        setPastedRich(false);
        return;
      }
      e.preventDefault();
      input.setRangeText(html, input.selectionStart, input.selectionEnd, 'end');
      input.dispatchEvent(new Event('input', { bubbles: true }));
      setPastedRich(true);
    };
    input.addEventListener('paste', onPaste);
    onCleanup(() => input.removeEventListener('paste', onPaste));
  });

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="html-to-markdown" preview={Preview}>
        {copy.heroNote}
      </ToolHero>
      <TransformTool
        id="html-to-markdown"
        inputLabel="HTML"
        outputLabel="Markdown"
        transform={convert}
        extension="md"
        placeholder={'<h2>Setup</h2>\n<p>Run <code>npm install</code>, then read the <a href="https://example.com">guide</a>.</p>'}
      />
      <Show when={pastedRich()}>
        <p class="mt-2 text-xs text-muted" role="status">
          You pasted from a web page or document, so its HTML was pasted rather than its plain text.
        </p>
      </Show>
      <ToolContent route="html-to-markdown" copy={copy} />
    </main>
  );
}
