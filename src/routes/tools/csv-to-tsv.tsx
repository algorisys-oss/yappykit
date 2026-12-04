import ToolHero from '../../components/ToolHero';
import CsvJobTool, { createCsvInput } from '../../components/CsvJobTool';
import { Preview } from '../previews/csv-to-tsv';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import copy from '../../catalogue/csv-to-tsv/copy';

const SAMPLE = {
  name: 'team.csv',
  text: 'name,role,city\n"Lee, Ann",Engineer,Lisbon\nBayo Okafor,Designer,Lagos\nPriya Patel,"Lead, Data",Pune\n',
};

/** CSV to TSV (English only; see src/catalogue). */
export default function Tool() {
  useSeo('csv-to-tsv', copy);
  const input = createCsvInput();

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="csv-to-tsv" preview={Preview}>
        {copy.heroNote}
      </ToolHero>
      <CsvJobTool
        id="csv-tsv"
        tool="csv-to-tsv"
        input={input}
        inputLabel="CSV"
        placeholder={'name,city\nAnn,Lisbon'}
        sample={SAMPLE}
        job={() => ({ op: 'convert', text: input.text(), name: input.name(), options: { from: input.readAs(), to: '\t' } })}
      />
      <ToolContent route="csv-to-tsv" copy={copy} />
    </main>
  );
}
