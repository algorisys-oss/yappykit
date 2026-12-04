import { createSignal } from 'solid-js';
import { SegmentedControl, Switch } from '../../lib/zen';
import ToolHero from '../../components/ToolHero';
import TransformTool from '../../components/TransformTool';
import { Preview } from '../previews/remove-duplicate-lines';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { DEFAULT_LINE_OPTIONS, processLines, type LineResult } from '@core/text/lines';
import { checkLineInput, countLines, nLines } from '@core/text/line-tools';
import copy from '../../catalogue/remove-duplicate-lines/copy';

/** Remove Duplicate Lines (English only; see src/catalogue). */
export default function Tool() {
  useSeo('remove-duplicate-lines', copy);
  const [keep, setKeep] = createSignal<'keep-first' | 'keep-last'>('keep-first');
  const [ignoreCase, setIgnoreCase] = createSignal(false);
  const [trim, setTrim] = createSignal(false);
  let last: LineResult | undefined;

  function dedupe(text: string): string {
    checkLineInput(text);
    last = processLines(text, { ...DEFAULT_LINE_OPTIONS, dedupe: keep(), ignoreCase: ignoreCase(), trim: trim() });
    return last.text;
  }

  function note(input: string): string {
    const n = last?.removedDuplicates ?? 0;
    const total = countLines(input);
    return n
      ? `Removed ${n} duplicate ${n === 1 ? 'line' : 'lines'}: ${nLines(total)} down to ${last!.lines.toLocaleString('en')}.`
      : `No duplicates in ${nLines(total)}.`;
  }

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="remove-duplicate-lines" preview={Preview}>
        {copy.heroNote}
      </ToolHero>
      <TransformTool
        id="remove-duplicate-lines"
        inputLabel="Text"
        outputLabel="Without duplicates"
        mono={false}
        placeholder={'apple\npear\napple\nfig'}
        transform={dedupe}
        note={note}
        options={
          <>
            <SegmentedControl
              aria-label="Which copy to keep"
              options={[
                { value: 'keep-first', label: 'Keep the first' },
                { value: 'keep-last', label: 'Keep the last' },
              ]}
              value={keep()}
              onChange={setKeep}
            />
            <label class="flex items-center gap-3 text-sm text-fg">
              <Switch checked={ignoreCase()} onChange={setIgnoreCase} />
              Ignore capitals
            </label>
            <label class="flex items-center gap-3 text-sm text-fg">
              <Switch checked={trim()} onChange={setTrim} />
              Trim spaces at the ends first
            </label>
          </>
        }
      />
      <ToolContent route="remove-duplicate-lines" copy={copy} />
    </main>
  );
}
