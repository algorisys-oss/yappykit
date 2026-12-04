import { createSignal, For } from 'solid-js';
import { Switch } from '../../lib/zen';
import ToolHero from '../../components/ToolHero';
import TransformTool from '../../components/TransformTool';
import { Preview } from '../previews/sort-lines';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { DEFAULT_LINE_OPTIONS, processLines, type LineOrder, type LineResult } from '@core/text/lines';
import { checkLineInput, movedLines, nLines } from '@core/text/line-tools';
import copy from '../../catalogue/sort-lines/copy';

// Each choice names the order the visitor wants; natural is the default A to Z
// because "item 2" before "item 10" is what people expect from a list.
const ORDERS: ReadonlyArray<{ value: string; label: string; order: LineOrder; descending: boolean }> = [
  { value: 'az', label: 'A to Z', order: 'natural', descending: false },
  { value: 'za', label: 'Z to A', order: 'natural', descending: true },
  { value: 'az-strict', label: 'A to Z, strictly (10 before 2)', order: 'alpha', descending: false },
  { value: 'num-up', label: 'By number, smallest first', order: 'numeric', descending: false },
  { value: 'num-down', label: 'By number, largest first', order: 'numeric', descending: true },
  { value: 'short', label: 'Shortest line first', order: 'length', descending: false },
  { value: 'long', label: 'Longest line first', order: 'length', descending: true },
  { value: 'reverse', label: 'Reverse the current order', order: 'reverse', descending: false },
];

const selectClass = 'min-h-11 max-w-full rounded border border-border bg-bg px-2 text-sm text-fg';

/** Sort Lines (English only; see src/catalogue). */
export default function Tool() {
  useSeo('sort-lines', copy);
  const [choice, setChoice] = createSignal('az');
  const [dedupe, setDedupe] = createSignal(false);
  const [dropBlank, setDropBlank] = createSignal(false);
  let last: LineResult | undefined;

  function sort(text: string): string {
    checkLineInput(text);
    const o = ORDERS.find((x) => x.value === choice()) ?? ORDERS[0]!;
    last = processLines(text, {
      ...DEFAULT_LINE_OPTIONS,
      order: o.order,
      descending: o.descending,
      dedupe: dedupe() ? 'keep-first' : 'off',
      removeEmpty: dropBlank(),
    });
    return last.text;
  }

  function note(input: string, output: string): string {
    if (!last) return '';
    const removed = last.removedDuplicates + last.removedEmpty;
    let s = `Sorted ${nLines(last.lines)}.`;
    if (last.removedDuplicates) s += ` Removed ${last.removedDuplicates} duplicate${last.removedDuplicates === 1 ? '' : 's'}.`;
    if (last.removedEmpty) s += ` Removed ${last.removedEmpty} blank line${last.removedEmpty === 1 ? '' : 's'}.`;
    if (!removed) s += ` ${nLines(movedLines(input, output))} changed place.`;
    return s;
  }

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="sort-lines" preview={Preview}>
        {copy.heroNote}
      </ToolHero>
      <TransformTool
        id="sort-lines"
        inputLabel="Text"
        outputLabel="Sorted"
        mono={false}
        placeholder={'pear\nitem 10\napple\nitem 2'}
        transform={sort}
        note={note}
        options={
          <>
            <label class="flex min-w-0 max-w-full flex-wrap items-center gap-2 text-sm text-fg">
              Order
              <select class={selectClass} value={choice()} onChange={(e) => setChoice(e.currentTarget.value)}>
                <For each={ORDERS}>{(o) => <option value={o.value}>{o.label}</option>}</For>
              </select>
            </label>
            <label class="flex items-center gap-3 text-sm text-fg">
              <Switch checked={dedupe()} onChange={setDedupe} />
              Remove duplicates
            </label>
            <label class="flex items-center gap-3 text-sm text-fg">
              <Switch checked={dropBlank()} onChange={setDropBlank} />
              Drop blank lines
            </label>
          </>
        }
      />
      <ToolContent route="sort-lines" copy={copy} />
    </main>
  );
}
