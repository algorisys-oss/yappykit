import { createMemo, createSignal, Show } from 'solid-js';
import ToolHero from '../../components/ToolHero';
import CalcTool, { type CalcSection } from '../../components/CalcTool';
import { CalcTable } from '../../components/CalcExtras';
import { Preview } from '../previews/weighted-average';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { display } from '@core/maths/statistics';
import { weightedReport, type WeightedReport } from '@core/maths/weighted';
import copy from '../../catalogue/weighted-average/copy';

/** A course grade: homework 20%, midterm 30%, final 50%. */
const EXAMPLE = '90 20%\n75 30%\n82 50%';

/** Up to this many lines the table lists each one; past it a table only gets in the way. */
const TABLE_ROWS = 50;

const pct = (share: number) => `${display(share * 100)}%`;

/** Weighted Average Calculator (English only; see src/catalogue). */
export default function Tool() {
  useSeo('weighted-average', copy);
  const [text, setText] = createSignal(EXAMPLE);

  const result = createMemo((): WeightedReport | Error | null => {
    if (text().trim() === '') return null;
    try {
      return weightedReport(text());
    } catch (err) {
      return err as Error;
    }
  });

  const ok = () => {
    const r = result();
    return r instanceof Error ? null : r;
  };

  function compute(): CalcSection[] | null {
    const r = result();
    if (r instanceof Error) throw r;
    if (!r) return null;
    return [
      {
        title: 'Weighted average',
        rows: [
          { label: 'Weighted average', value: display(r.mean), hint: `${display(r.sumOfProducts)} ÷ ${display(r.totalWeight)}: each value times its weight, added up, over the total weight.` },
          { label: 'Total weight', value: display(r.totalWeight) },
          { label: 'Plain average', value: display(r.plainMean), hint: 'Every value counted once, for comparison.' },
        ],
        note:
          r.rows.length <= TABLE_ROWS
            ? 'Each line, its value times its weight and its share of the total weight are in the table below.'
            : `The table is shown for up to ${TABLE_ROWS} lines. The answer above uses all ${r.rows.length.toLocaleString('en')}.`,
      },
    ];
  }

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="weighted-average" preview={Preview}>
        {copy.heroNote}
      </ToolHero>
      <CalcTool id="weighted" compute={compute} empty="Type a value and its weight on each line to see the weighted average.">
        <div>
          <label class="mb-1 block text-sm font-medium" for="weighted-input">
            Values and weights
          </label>
          <textarea
            id="weighted-input"
            value={text()}
            onInput={(e) => setText(e.currentTarget.value)}
            spellcheck={false}
            aria-describedby="weighted-input-hint"
            class="box-border h-36 w-full rounded border border-border bg-bg p-3 font-mono text-sm text-fg"
          />
          <p id="weighted-input-hint" class="mt-1 text-xs text-muted">
            One line each: the value, then its weight, separated by a space, a comma or a tab. Two spreadsheet columns paste in as they are. A % sign after a weight is fine.
          </p>
        </div>
      </CalcTool>
      <Show when={ok() && ok()!.rows.length <= TABLE_ROWS ? ok() : null}>
        {(r) => (
          <CalcTable
            id="weighted-table"
            caption="Each value and what its weight adds"
            headers={['Value', 'Weight', 'Value × weight', 'Share of weight']}
            rows={[
              ...r().rows.map((row) => [display(row.value), display(row.weight), display(row.product), pct(row.share)]),
              ['Total', display(r().totalWeight), display(r().sumOfProducts), '100%'],
            ]}
          />
        )}
      </Show>
      <ToolContent route="weighted-average" copy={copy} />
    </main>
  );
}
