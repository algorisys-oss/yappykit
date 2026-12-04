import { createMemo, createSignal, For, Show } from 'solid-js';
import ToolHero from '../../components/ToolHero';
import CsvJobTool, { createCsvInput } from '../../components/CsvJobTool';
import { selectClass } from '../../components/CsvKit';
import { Preview } from '../previews/csv-split-column';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { readHeader } from '@core/csv/columns';
import copy from '../../catalogue/csv-split-column/copy';

const SAMPLE = {
  name: 'people.csv',
  text: 'id,full name,city\n1,Ann Lee,Lisbon\n2,Bayo Tunde Okafor,Lagos\n3,Priya,Pune\n',
};

const SEPARATORS = [
  { value: ' ', label: 'A space' },
  { value: ',', label: 'A comma' },
  { value: ';', label: 'A semicolon' },
  { value: '-', label: 'A hyphen' },
  { value: '/', label: 'A slash' },
  { value: 'other', label: 'Something else' },
];

const inputClass = 'min-h-11 box-border w-full rounded border border-border bg-bg px-3 text-sm text-fg';

/** Column Splitter (English only; see src/catalogue). */
export default function Tool() {
  useSeo('csv-split-column', copy);
  const input = createCsvInput();
  const [column, setColumn] = createSignal(-1);
  const [sepChoice, setSepChoice] = createSignal(' ');
  const [customSep, setCustomSep] = createSignal(' | ');
  const [parts, setParts] = createSignal(0);
  const [names, setNames] = createSignal('');
  const [keep, setKeep] = createSignal(false);
  const [trim, setTrim] = createSignal(true);

  const header = createMemo(() => (input.text().trim() ? readHeader(input.text(), input.readAs()).header : []));
  const separator = () => (sepChoice() === 'other' ? customSep() : sepChoice());

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="csv-split-column" preview={Preview}>
        {copy.heroNote}
      </ToolHero>
      <CsvJobTool
        id="csv-split"
        tool="csv-split-column"
        input={input}
        inputLabel="CSV"
        placeholder={'full name,city\nAnn Lee,Lisbon'}
        sample={SAMPLE}
        onSample={() => {
          setColumn(1);
          setParts(2);
          setNames('first, last');
        }}
        waiting="Pick the column to split."
        job={() => {
          const c = column();
          if (c < 0 || c >= header().length) return null;
          return {
            op: 'split',
            text: input.text(),
            name: input.name(),
            options: {
              delimiter: input.readAs(),
              column: c,
              separator: separator(),
              parts: parts(),
              names: names().split(','),
              keep: keep(),
              trim: trim(),
            },
          };
        }}
      >
        <div class="grid gap-4 sm:grid-cols-2">
          <div>
            <label class="mb-1 block text-sm font-medium" for="csv-split-column">
              Column to split
            </label>
            <select id="csv-split-column" class={selectClass} value={column()} onChange={(e) => setColumn(Number(e.currentTarget.value))}>
              <option value={-1}>Pick a column</option>
              <For each={header()}>{(h, i) => <option value={i()}>{h.trim() || `Column ${i() + 1}`}</option>}</For>
            </select>
          </div>
          <div>
            <label class="mb-1 block text-sm font-medium" for="csv-split-sep">
              Split on
            </label>
            <select id="csv-split-sep" class={selectClass} value={sepChoice()} onChange={(e) => setSepChoice(e.currentTarget.value)}>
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
            <label class="mb-1 block text-sm font-medium" for="csv-split-parts">
              New columns
            </label>
            <select
              id="csv-split-parts"
              class={selectClass}
              value={parts()}
              onChange={(e) => setParts(Number(e.currentTarget.value))}
              aria-describedby="csv-split-parts-hint"
            >
              <option value={0}>As many as the longest value needs</option>
              <For each={[2, 3, 4, 5]}>{(n) => <option value={n}>{n}</option>}</For>
            </select>
            <p id="csv-split-parts-hint" class="mt-1 text-xs text-muted">
              With a fixed number, the last column keeps whatever is left over.
            </p>
          </div>
          <div>
            <label class="mb-1 block text-sm font-medium" for="csv-split-names">
              Their names
            </label>
            <input
              id="csv-split-names"
              class={inputClass}
              value={names()}
              onInput={(e) => setNames(e.currentTarget.value)}
              placeholder="first, last"
              aria-describedby="csv-split-names-hint"
            />
            <p id="csv-split-names-hint" class="mt-1 text-xs text-muted">
              Separated by commas. Any left out are numbered, such as "full name 1".
            </p>
          </div>
        </div>
        <div class="flex flex-wrap gap-x-6">
          <label class="inline-flex min-h-11 cursor-pointer items-center gap-2 text-sm">
            <input type="checkbox" checked={trim()} onChange={(e) => setTrim(e.currentTarget.checked)} />
            Trim spaces around each part
          </label>
          <label class="inline-flex min-h-11 cursor-pointer items-center gap-2 text-sm">
            <input type="checkbox" checked={keep()} onChange={(e) => setKeep(e.currentTarget.checked)} />
            Keep the original column
          </label>
        </div>
      </CsvJobTool>
      <ToolContent route="csv-split-column" copy={copy} />
    </main>
  );
}
