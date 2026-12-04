import { createSignal, For } from 'solid-js';
import ToolHero from '../../components/ToolHero';
import CsvJobTool, { createCsvInput } from '../../components/CsvJobTool';
import { selectClass } from '../../components/CsvKit';
import { Preview } from '../previews/csv-delimiter-converter';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { DELIMITERS, type Delimiter } from '@core/csv/csv';
import copy from '../../catalogue/csv-delimiter-converter/copy';

const SAMPLE = {
  name: 'prices.csv',
  text: 'product;price;note\nCoffee;3,50;"Hot; large"\nTea;2,80;\nJuice;4,10;"Orange, fresh"\n',
};

/** CSV Delimiter Converter (English only; see src/catalogue). */
export default function Tool() {
  useSeo('csv-delimiter-converter', copy);
  const input = createCsvInput();
  const [to, setTo] = createSignal<Delimiter>(',');

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="csv-delimiter-converter" preview={Preview}>
        {copy.heroNote}
      </ToolHero>
      <CsvJobTool
        id="csv-delimiter"
        tool="csv-delimiter-converter"
        input={input}
        inputLabel="Delimited text"
        placeholder={'name;city\nAnn;Lisbon'}
        sample={SAMPLE}
        onSample={() => setTo(',')}
        job={() => ({ op: 'convert', text: input.text(), name: input.name(), options: { from: input.readAs(), to: to() } })}
      >
        <div class="max-w-64">
          <label class="mb-1 block text-sm font-medium" for="csv-delimiter-to">
            Write it with
          </label>
          <select id="csv-delimiter-to" class={selectClass} value={to()} onChange={(e) => setTo(e.currentTarget.value as Delimiter)}>
            <For each={DELIMITERS}>{(d) => <option value={d.value}>{d.label}</option>}</For>
          </select>
        </div>
      </CsvJobTool>
      <ToolContent route="csv-delimiter-converter" copy={copy} />
    </main>
  );
}
