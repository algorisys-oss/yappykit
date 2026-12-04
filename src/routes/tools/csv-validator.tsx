import ToolHero from '../../components/ToolHero';
import CsvJobTool, { createCsvInput } from '../../components/CsvJobTool';
import { Preview } from '../previews/csv-validator';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import copy from '../../catalogue/csv-validator/copy';

const SAMPLE = {
  name: 'contacts.csv',
  text: 'name,email,,phone\nAnn Lee,ann@example.com,,555-0100\nBayo Okafor,bayo@example.com\n\nPriya "Pri" Patel,priya@example.com,,555-0102,extra\n',
};

/** CSV Validator (English only; see src/catalogue). */
export default function Tool() {
  useSeo('csv-validator', copy);
  const input = createCsvInput();

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="csv-validator" preview={Preview}>
        {copy.heroNote}
      </ToolHero>
      <CsvJobTool
        id="csv-validate"
        tool="csv-validator"
        input={input}
        inputLabel="CSV to check"
        placeholder={'name,email\nAnn,ann@example.com'}
        sample={SAMPLE}
        job={() => ({ op: 'validate', text: input.text(), name: input.name(), options: { delimiter: input.readAs() } })}
      />
      <ToolContent route="csv-validator" copy={copy} />
    </main>
  );
}
