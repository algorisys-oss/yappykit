import { createSignal } from 'solid-js';
import ToolHero from '../../components/ToolHero';
import CsvJobTool, { createCsvInput } from '../../components/CsvJobTool';
import { selectClass } from '../../components/CsvKit';
import { Preview } from '../previews/csv-formatter';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import copy from '../../catalogue/csv-formatter/copy';

const SAMPLE = {
  name: 'orders.csv',
  text: 'order, customer ,total,status\n1001,  Ann Lee ,49.90,paid\n1002,"Bayo Okafor",12.00\n1003,Priya Patel,"7.50" ,refunded\n',
};

/** CSV Formatter (English only; see src/catalogue). */
export default function Tool() {
  useSeo('csv-formatter', copy);
  const input = createCsvInput();
  const [quote, setQuote] = createSignal<'needed' | 'all'>('needed');
  const [trim, setTrim] = createSignal(true);
  const [pad, setPad] = createSignal(true);

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="csv-formatter" preview={Preview}>
        {copy.heroNote}
      </ToolHero>
      <CsvJobTool
        id="csv-format"
        tool="csv-formatter"
        input={input}
        inputLabel="CSV"
        placeholder={'name , city\n Ann ,Lisbon'}
        sample={SAMPLE}
        job={() => ({ op: 'format', text: input.text(), name: input.name(), options: { delimiter: input.readAs(), quote: quote(), trim: trim(), pad: pad() } })}
      >
        <div class="max-w-80">
          <label class="mb-1 block text-sm font-medium" for="csv-format-quote">
            Quotes
          </label>
          <select id="csv-format-quote" class={selectClass} value={quote()} onChange={(e) => setQuote(e.currentTarget.value as 'needed' | 'all')}>
            <option value="needed">Only where a cell needs them</option>
            <option value="all">Around every cell</option>
          </select>
        </div>
        <div class="flex flex-wrap gap-x-6">
          <label class="inline-flex min-h-11 cursor-pointer items-center gap-2 text-sm">
            <input type="checkbox" checked={trim()} onChange={(e) => setTrim(e.currentTarget.checked)} />
            Trim spaces around each value
          </label>
          <label class="inline-flex min-h-11 cursor-pointer items-center gap-2 text-sm">
            <input type="checkbox" checked={pad()} onChange={(e) => setPad(e.currentTarget.checked)} />
            Fill short rows to the header's width
          </label>
        </div>
      </CsvJobTool>
      <ToolContent route="csv-formatter" copy={copy} />
    </main>
  );
}
