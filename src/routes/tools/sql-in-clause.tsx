import { createSignal } from 'solid-js';
import { SegmentedControl, Switch } from '../../lib/zen';
import ToolHero from '../../components/ToolHero';
import TransformTool from '../../components/TransformTool';
import { SqlInClausePreview } from '../text-previews';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { parseValues, sqlInClause } from '@core/text/sql-in';
import copy from '../../catalogue/sql-in-clause/copy';

type Quote = 'auto' | 'always';

/** Oracle's limit on the items in one IN list (ORA-01795). */
const ORACLE_LIMIT = 1000;

/** SQL IN Clause Generator (English only; see src/catalogue). */
export default function Tool() {
  useSeo('sql-in-clause', copy);
  const [quote, setQuote] = createSignal<Quote>('auto');
  const [dedupe, setDedupe] = createSignal(true);
  const [column, setColumn] = createSignal('');
  const [split, setSplit] = createSignal(false);

  function build(text: string): string {
    if (split() && column().trim() === '') {
      throw new Error('Type a column name to split the list. Each part needs its own "column IN (...)".');
    }
    return sqlInClause(text, {
      quote: quote(),
      dedupe: dedupe(),
      column: column(),
      chunk: split() ? ORACLE_LIMIT : 0,
    });
  }

  function note(input: string): string {
    const all = parseValues(input);
    const unique = new Set(all).size;
    const n = dedupe() ? unique : all.length;
    const gone = all.length - unique;
    const dropped = dedupe() && gone > 0 ? `, ${gone.toLocaleString('en')} ${gone === 1 ? 'duplicate' : 'duplicates'} removed` : '';
    const lists = split() ? Math.ceil(n / ORACLE_LIMIT) : 1;
    return `${n.toLocaleString('en')} ${n === 1 ? 'value' : 'values'}${dropped}${lists > 1 ? `, in ${lists} lists` : ''}.`;
  }

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="sql-in-clause" preview={SqlInClausePreview}>
        {copy.heroNote}
      </ToolHero>
      <TransformTool
        id="sql-in-clause"
        inputLabel="Values, one per line"
        outputLabel="SQL"
        placeholder={'1042\n1043\n1187'}
        extension="sql"
        transform={build}
        note={note}
        options={
          <>
            <SegmentedControl
              aria-label="Quotes"
              options={[
                { value: 'auto', label: 'Numbers bare, text quoted' },
                { value: 'always', label: 'Quote every value' },
              ]}
              value={quote()}
              onChange={setQuote}
            />
            <label class="flex items-center gap-3 text-sm text-fg">
              <Switch checked={dedupe()} onChange={setDedupe} />
              Remove duplicates
            </label>
            <label class="flex items-center gap-2 text-sm text-fg">
              Column
              <input
                type="text"
                value={column()}
                onInput={(e) => setColumn(e.currentTarget.value)}
                placeholder="Optional, e.g. customer_id"
                spellcheck={false}
                autocomplete="off"
                class="min-h-11 w-52 rounded border border-border bg-bg px-3 font-mono text-sm text-fg"
              />
            </label>
            <label class="flex items-center gap-3 text-sm text-fg">
              <Switch checked={split()} onChange={setSplit} />
              Stay under Oracle's 1,000 per list
            </label>
          </>
        }
      />
      <ToolContent route="sql-in-clause" copy={copy} />
    </main>
  );
}
