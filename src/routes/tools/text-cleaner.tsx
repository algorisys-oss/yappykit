import { createSignal } from 'solid-js';
import { SegmentedControl, Switch } from '../../lib/zen';
import ToolHero from '../../components/ToolHero';
import TransformTool from '../../components/TransformTool';
import { Preview } from '../previews/text-cleaner';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { cleanText, type CleanOptions } from '@core/text/clean';
import { checkLineInput, countLines, editedLines, nLines } from '@core/text/line-tools';
import copy from '../../catalogue/text-cleaner/copy';

/** Text Cleaner: the pasted-text cleanups as switches (English only; see src/catalogue). */
export default function Tool() {
  useSeo('text-cleaner', copy);
  // On by default: someone who opens a text cleaner wants clean text, not a settings page.
  const [html, setHtml] = createSignal(true);
  const [fancy, setFancy] = createSignal(true);
  const [quotes, setQuotes] = createSignal<CleanOptions['quotes']>('straight');
  const [spaces, setSpaces] = createSignal(true);
  const [blankLines, setBlankLines] = createSignal(true);

  function clean(text: string): string {
    checkLineInput(text);
    return cleanText(text, { html: html(), fancy: fancy(), quotes: quotes(), spaces: spaces(), blankLines: blankLines() });
  }

  function note(input: string, output: string): string {
    const before = countLines(input);
    const after = countLines(output);
    const changed = editedLines(input, output);
    let s = changed ? `Changed ${changed.toLocaleString('en')} of ${nLines(after)}.` : 'Nothing to clean.';
    if (before !== after) s += ` ${nLines(before)} in, ${after.toLocaleString('en')} out.`;
    return s;
  }

  const toggle = 'flex items-center gap-3 text-sm text-fg';

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="text-cleaner" preview={Preview}>
        {copy.heroNote}
      </ToolHero>
      <TransformTool
        id="text-cleaner"
        inputLabel="Text"
        outputLabel="Cleaned"
        mono={false}
        placeholder={'<p>Pasted   from a “web page”</p>'}
        transform={clean}
        note={note}
        options={
          <>
            <label class={toggle}>
              <Switch checked={html()} onChange={setHtml} />
              Strip HTML tags
            </label>
            <label class={toggle}>
              <Switch checked={fancy()} onChange={setFancy} />
              Fancy letters to plain
            </label>
            <label class={toggle}>
              <Switch checked={spaces()} onChange={setSpaces} />
              Remove extra spaces
            </label>
            <label class={toggle}>
              <Switch checked={blankLines()} onChange={setBlankLines} />
              Squeeze blank lines
            </label>
            <div class="flex flex-wrap items-center gap-2 text-sm text-fg">
              <span aria-hidden="true">Quotes</span>
              <SegmentedControl
                aria-label="Quotes"
                options={[
                  { value: 'straight', label: 'Straight' },
                  { value: 'smart', label: 'Curly' },
                  { value: 'keep', label: 'Leave as they are' },
                ]}
                value={quotes()}
                onChange={setQuotes}
              />
            </div>
          </>
        }
      />
      <ToolContent route="text-cleaner" copy={copy} />
    </main>
  );
}
