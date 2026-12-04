import { createSignal, For, Show } from 'solid-js';
import { SegmentedControl } from '../../lib/zen';
import ToolHero from '../../components/ToolHero';
import TransformTool from '../../components/TransformTool';
import { Preview } from '../previews/line-numbers';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import {
  addLineNumbers,
  checkLineInput,
  countLines,
  movedLines,
  nLines,
  removeLineNumbers,
  type NumberOptions,
} from '@core/text/line-tools';
import copy from '../../catalogue/line-numbers/copy';

const STYLES = [
  { value: '. ', label: '1. line' },
  { value: ') ', label: '1) line' },
  { value: ': ', label: '1: line' },
  { value: ' | ', label: '1 | line' },
  { value: ' - ', label: '1 - line' },
  { value: '\t', label: '1, then a tab' },
  { value: ' ', label: '1 line' },
];

const PADS: ReadonlyArray<{ value: NonNullable<NumberOptions['pad']>; label: string }> = [
  { value: 'none', label: 'No padding' },
  { value: 'spaces', label: 'Line up with spaces' },
  { value: 'zeros', label: 'Leading zeros' },
];

const field = 'min-h-11 rounded border border-border bg-bg px-2 text-sm text-fg';

/** Add Line Numbers, and take them off again (English only; see src/catalogue). */
export default function Tool() {
  useSeo('line-numbers', copy);
  const [mode, setMode] = createSignal<'add' | 'remove'>('add');
  const [start, setStart] = createSignal('1');
  const [separator, setSeparator] = createSignal('. ');
  const [pad, setPad] = createSignal<NonNullable<NumberOptions['pad']>>('none');

  const first = () => {
    const n = Number.parseInt(start(), 10);
    return Number.isFinite(n) ? n : 1;
  };

  function run(text: string): string {
    checkLineInput(text);
    return mode() === 'add'
      ? addLineNumbers(text, { start: first(), separator: separator(), pad: pad() })
      : removeLineNumbers(text);
  }

  function note(input: string, output: string): string {
    const total = countLines(input);
    if (mode() === 'add') return `Numbered ${nLines(total)}, ${first()} to ${first() + total - 1}.`;
    const n = movedLines(input, output);
    return n ? `Removed numbers from ${n.toLocaleString('en')} of ${nLines(total)}.` : `No line numbers found in ${nLines(total)}.`;
  }

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="line-numbers" preview={Preview}>
        {copy.heroNote}
      </ToolHero>
      <TransformTool
        id="line-numbers"
        inputLabel="Text"
        outputLabel={mode() === 'add' ? 'Numbered' : 'Without numbers'}
        placeholder={'apple\npear\nfig'}
        transform={run}
        note={note}
        options={
          <>
            <SegmentedControl
              aria-label="Add or remove"
              options={[
                { value: 'add', label: 'Add numbers' },
                { value: 'remove', label: 'Remove numbers' },
              ]}
              value={mode()}
              onChange={setMode}
            />
            <Show when={mode() === 'add'}>
              <label class="flex items-center gap-2 text-sm text-fg">
                Start at
                <input
                  type="text"
                  inputmode="numeric"
                  value={start()}
                  onInput={(e) => setStart(e.currentTarget.value.replace(/[^\d-]/g, ''))}
                  autocomplete="off"
                  class={`${field} w-20 font-mono`}
                />
              </label>
              <label class="flex items-center gap-2 text-sm text-fg">
                Style
                <select class={field} value={separator()} onChange={(e) => setSeparator(e.currentTarget.value)}>
                  <For each={STYLES}>{(s) => <option value={s.value}>{s.label}</option>}</For>
                </select>
              </label>
              <label class="flex items-center gap-2 text-sm text-fg">
                Padding
                <select
                  class={field}
                  value={pad()}
                  onChange={(e) => setPad(e.currentTarget.value as NonNullable<NumberOptions['pad']>)}
                >
                  <For each={PADS}>{(p) => <option value={p.value}>{p.label}</option>}</For>
                </select>
              </label>
            </Show>
          </>
        }
      />
      <ToolContent route="line-numbers" copy={copy} />
    </main>
  );
}
