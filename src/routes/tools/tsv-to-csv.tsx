import { createSignal } from 'solid-js';
import ToolHero from '../../components/ToolHero';
import CsvJobTool, { createCsvInput } from '../../components/CsvJobTool';
import { selectClass } from '../../components/CsvKit';
import { Preview } from '../previews/tsv-to-csv';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import copy from '../../catalogue/tsv-to-csv/copy';

const SAMPLE = {
  name: 'team.tsv',
  text: 'name\trole\tcity\nLee, Ann\tEngineer\tLisbon\nBayo Okafor\tDesigner\tLagos\nPriya Patel\tLead, Data\tPune\n',
};

/** TSV to CSV (English only; see src/catalogue). The input is always read as tab-separated. */
export default function Tool() {
  useSeo('tsv-to-csv', copy);
  const input = createCsvInput('\t');
  const [to, setTo] = createSignal<',' | ';'>(',');

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="tsv-to-csv" preview={Preview}>
        {copy.heroNote}
      </ToolHero>
      <CsvJobTool
        id="tsv-csv"
        tool="tsv-to-csv"
        input={input}
        readAs={false}
        inputLabel="Tab-separated text"
        placeholder="Paste cells copied from Excel or Google Sheets"
        sample={SAMPLE}
        job={() => ({ op: 'convert', text: input.text(), name: input.name(), options: { from: '\t', to: to() } })}
      >
        <div class="max-w-80">
          <label class="mb-1 block text-sm font-medium" for="tsv-csv-to">
            Separate the CSV with
          </label>
          <select
            id="tsv-csv-to"
            class={selectClass}
            value={to()}
            onChange={(e) => setTo(e.currentTarget.value as ',' | ';')}
            aria-describedby="tsv-csv-to-hint"
          >
            <option value=",">Commas</option>
            <option value=";">Semicolons</option>
          </select>
          <p id="tsv-csv-to-hint" class="mt-1 text-xs text-muted">
            Excel in much of Europe expects semicolons, because the comma there is the decimal mark.
          </p>
        </div>
      </CsvJobTool>
      <ToolContent route="tsv-to-csv" copy={copy} />
    </main>
  );
}
