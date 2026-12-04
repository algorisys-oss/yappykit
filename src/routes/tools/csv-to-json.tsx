import { createSignal } from 'solid-js';
import ToolHero from '../../components/ToolHero';
import CsvJobTool, { createCsvInput } from '../../components/CsvJobTool';
import { selectClass } from '../../components/CsvKit';
import { Preview } from '../previews/csv-to-json';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import copy from '../../catalogue/csv-to-json/copy';

const SAMPLE = {
  name: 'customers.csv',
  text: 'id,name,zip,active,balance\n1,Ann Lee,02139,true,120.50\n2,"Okafor, Bayo",10001,false,\n3,Priya Patel,94105,TRUE,87\n',
};

/** CSV to JSON (English only; see src/catalogue). */
export default function Tool() {
  useSeo('csv-to-json', copy);
  const input = createCsvInput();
  const [types, setTypes] = createSignal<'text' | 'detect'>('detect');

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="csv-to-json" preview={Preview}>
        {copy.heroNote}
      </ToolHero>
      <CsvJobTool
        id="csv-json"
        tool="csv-to-json"
        input={input}
        inputLabel="CSV"
        placeholder={'id,name,active\n1,Ann,true'}
        sample={SAMPLE}
        job={() => ({ op: 'json', text: input.text(), name: input.name(), options: { delimiter: input.readAs(), types: types() } })}
      >
        <div class="max-w-80">
          <label class="mb-1 block text-sm font-medium" for="csv-json-types">
            Values
          </label>
          <select
            id="csv-json-types"
            class={selectClass}
            value={types()}
            onChange={(e) => setTypes(e.currentTarget.value as 'text' | 'detect')}
            aria-describedby="csv-json-types-hint"
          >
            <option value="detect">Numbers, true and false typed</option>
            <option value="text">Every value as text</option>
          </select>
          <p id="csv-json-types-hint" class="mt-1 text-xs text-muted">
            Typed: 42 becomes a number, an empty cell becomes null. A ZIP code like 02139 always stays text.
          </p>
        </div>
      </CsvJobTool>
      <ToolContent route="csv-to-json" copy={copy} />
    </main>
  );
}
