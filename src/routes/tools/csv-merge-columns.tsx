import { createMemo, createSignal, For, Show } from 'solid-js';
import ToolHero from '../../components/ToolHero';
import CsvJobTool, { createCsvInput } from '../../components/CsvJobTool';
import { selectClass } from '../../components/CsvKit';
import { Preview } from '../previews/csv-merge-columns';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { readHeader } from '@core/csv/columns';
import copy from '../../catalogue/csv-merge-columns/copy';

const SAMPLE = {
  name: 'people.csv',
  text: 'id,first,middle,last,email\n1,Ann,,Lee,ann@example.com\n2,Bayo,Tunde,Okafor,bayo@example.com\n3,Priya,,Patel,priya@example.com\n',
};

const SEPARATORS = [
  { value: ' ', label: 'A space' },
  { value: ', ', label: 'A comma and a space' },
  { value: '-', label: 'A hyphen' },
  { value: '', label: 'Nothing' },
  { value: 'other', label: 'Something else' },
];

const inputClass = 'min-h-11 box-border w-full rounded border border-border bg-bg px-3 text-sm text-fg';

/** Column Merger (English only; see src/catalogue). */
export default function Tool() {
  useSeo('csv-merge-columns', copy);
  const input = createCsvInput();
  // Picked column positions, in the order they were ticked: the order their values are joined.
  // They belong to the header they were ticked against, so loading a file with
  // other columns clears them instead of merging whatever sits at those positions.
  const [picks, setPicks] = createSignal<{ header: string; cols: number[] }>({ header: '', cols: [] });
  const [sepChoice, setSepChoice] = createSignal(' ');
  const [customSep, setCustomSep] = createSignal(' / ');
  const [name, setName] = createSignal('');
  const [keep, setKeep] = createSignal(false);
  const [skipEmpty, setSkipEmpty] = createSignal(true);

  const header = createMemo(() => (input.text().trim() ? readHeader(input.text(), input.readAs()).header : []));
  const headerKey = (h: string[]) => h.join('\u0000');
  const picked = () => (picks().header === headerKey(header()) ? picks().cols : []);
  const setPicked = (cols: number[], h: string[] = header()) => setPicks({ header: headerKey(h), cols });
  const valid = () => picked().filter((i) => i < header().length);
  const separator = () => (sepChoice() === 'other' ? customSep() : sepChoice());
  const toggle = (i: number, on: boolean) => {
    const p = picked();
    setPicked(on ? [...p.filter((x) => x !== i), i] : p.filter((x) => x !== i));
  };

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="csv-merge-columns" preview={Preview}>
        {copy.heroNote}
      </ToolHero>
      <CsvJobTool
        id="csv-merge"
        tool="csv-merge-columns"
        input={input}
        inputLabel="CSV"
        placeholder={'first,last\nAnn,Lee'}
        sample={SAMPLE}
        onSample={() => {
          setPicked([1, 2, 3], readHeader(SAMPLE.text, 'auto').header);
          setName('full name');
        }}
        waiting="Tick at least two columns to merge."
        job={() => {
          const cols = valid();
          if (cols.length < 2) return null;
          return {
            op: 'merge',
            text: input.text(),
            name: input.name(),
            options: { delimiter: input.readAs(), columns: cols, separator: separator(), name: name(), keep: keep(), skipEmpty: skipEmpty() },
          };
        }}
      >
        <fieldset class="m-0 border-0 p-0">
          <legend class="mb-1 text-sm font-medium">Columns to merge, in order</legend>
          <Show when={header().length > 0} fallback={<p class="m-0 text-xs text-muted">The columns appear here once there is CSV above.</p>}>
            <div class="flex flex-wrap gap-x-5">
              <For each={header()}>
                {(h, i) => (
                  <label class="inline-flex min-h-11 cursor-pointer items-center gap-2 text-sm">
                    <input type="checkbox" checked={valid().includes(i())} onChange={(e) => toggle(i(), e.currentTarget.checked)} />
                    {h.trim() || `Column ${i() + 1}`}
                    <Show when={valid().indexOf(i()) >= 0}>
                      <span class="text-xs text-muted">({valid().indexOf(i()) + 1})</span>
                    </Show>
                  </label>
                )}
              </For>
            </div>
            <p class="m-0 mt-1 text-xs text-muted">Values are joined in the order you tick the columns, shown by the numbers.</p>
          </Show>
        </fieldset>
        <div class="grid gap-4 sm:grid-cols-2">
          <div>
            <label class="mb-1 block text-sm font-medium" for="csv-merge-sep">
              Between the values
            </label>
            <select id="csv-merge-sep" class={selectClass} value={sepChoice()} onChange={(e) => setSepChoice(e.currentTarget.value)}>
              <For each={SEPARATORS}>{(s) => <option value={s.value}>{s.label}</option>}</For>
            </select>
            <Show when={sepChoice() === 'other'}>
              <input
                aria-label="Your separator"
                class={`${inputClass} mt-2 font-mono`}
                value={customSep()}
                onInput={(e) => setCustomSep(e.currentTarget.value)}
                spellcheck={false}
              />
            </Show>
          </div>
          <div>
            <label class="mb-1 block text-sm font-medium" for="csv-merge-name">
              Name of the new column
            </label>
            <input
              id="csv-merge-name"
              class={inputClass}
              value={name()}
              onInput={(e) => setName(e.currentTarget.value)}
              placeholder="The merged names, joined"
              aria-describedby="csv-merge-name-hint"
            />
            <p id="csv-merge-name-hint" class="mt-1 text-xs text-muted">
              Left empty, it is the column names joined the same way.
            </p>
          </div>
        </div>
        <div class="flex flex-wrap gap-x-6">
          <label class="inline-flex min-h-11 cursor-pointer items-center gap-2 text-sm">
            <input type="checkbox" checked={skipEmpty()} onChange={(e) => setSkipEmpty(e.currentTarget.checked)} />
            Skip empty cells
          </label>
          <label class="inline-flex min-h-11 cursor-pointer items-center gap-2 text-sm">
            <input type="checkbox" checked={keep()} onChange={(e) => setKeep(e.currentTarget.checked)} />
            Keep the original columns
          </label>
        </div>
      </CsvJobTool>
      <ToolContent route="csv-merge-columns" copy={copy} />
    </main>
  );
}
