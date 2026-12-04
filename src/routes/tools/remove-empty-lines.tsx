import { createSignal } from 'solid-js';
import { SegmentedControl } from '../../lib/zen';
import ToolHero from '../../components/ToolHero';
import TransformTool from '../../components/TransformTool';
import { Preview } from '../previews/remove-empty-lines';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { DEFAULT_LINE_OPTIONS, processLines } from '@core/text/lines';
import { checkLineInput, countLines, nLines, squeezeBlankLines } from '@core/text/line-tools';
import copy from '../../catalogue/remove-empty-lines/copy';

/** Remove Empty Lines (English only; see src/catalogue). */
export default function Tool() {
  useSeo('remove-empty-lines', copy);
  const [mode, setMode] = createSignal<'all' | 'one'>('all');

  function clean(text: string): string {
    checkLineInput(text);
    return mode() === 'all' ? processLines(text, { ...DEFAULT_LINE_OPTIONS, removeEmpty: true }).text : squeezeBlankLines(text);
  }

  function note(input: string, output: string): string {
    const before = countLines(input);
    const n = before - countLines(output);
    return n
      ? `Removed ${n} empty ${n === 1 ? 'line' : 'lines'}: ${nLines(before)} down to ${countLines(output).toLocaleString('en')}.`
      : `No empty lines to remove in ${nLines(before)}.`;
  }

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="remove-empty-lines" preview={Preview}>
        {copy.heroNote}
      </ToolHero>
      <TransformTool
        id="remove-empty-lines"
        inputLabel="Text"
        outputLabel="Without empty lines"
        mono={false}
        placeholder={'First paragraph.\n\n\nSecond paragraph.'}
        transform={clean}
        note={note}
        options={
          <SegmentedControl
            aria-label="Empty lines"
            options={[
              { value: 'all', label: 'Remove them all' },
              { value: 'one', label: 'Keep one between paragraphs' },
            ]}
            value={mode()}
            onChange={setMode}
          />
        }
      />
      <ToolContent route="remove-empty-lines" copy={copy} />
    </main>
  );
}
