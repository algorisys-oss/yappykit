import { createSignal } from 'solid-js';
import { Switch } from '../../lib/zen';
import ToolHero from '../../components/ToolHero';
import TransformTool from '../../components/TransformTool';
import { Preview } from '../previews/remove-extra-spaces';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { collapseSpaces } from '@core/text/clean';
import { checkLineInput, countLines, editedLines, nLines } from '@core/text/line-tools';
import copy from '../../catalogue/remove-extra-spaces/copy';

/** Remove Extra Spaces (English only; see src/catalogue). */
export default function Tool() {
  useSeo('remove-extra-spaces', copy);
  const [blankLines, setBlankLines] = createSignal(false);

  function clean(text: string): string {
    checkLineInput(text);
    return collapseSpaces(text, { blankLines: blankLines() });
  }

  function note(input: string, output: string): string {
    const out = countLines(output);
    const changed = editedLines(input, output);
    const dropped = countLines(input) - out;
    let s = changed ? `Changed ${changed.toLocaleString('en')} of ${nLines(out)}.` : `No extra spaces in ${nLines(out)}.`;
    if (dropped > 0) s += ` Removed ${dropped} blank ${dropped === 1 ? 'line' : 'lines'}.`;
    return s;
  }

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="remove-extra-spaces" preview={Preview}>
        {copy.heroNote}
      </ToolHero>
      <TransformTool
        id="remove-extra-spaces"
        inputLabel="Text"
        outputLabel="With single spaces"
        mono={false}
        placeholder={'Too   many    spaces  here.'}
        transform={clean}
        note={note}
        options={
          <label class="flex items-center gap-3 text-sm text-fg">
            <Switch checked={blankLines()} onChange={setBlankLines} />
            Squeeze runs of blank lines to one
          </label>
        }
      />
      <ToolContent route="remove-extra-spaces" copy={copy} />
    </main>
  );
}
