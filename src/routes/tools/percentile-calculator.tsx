import { createSignal } from 'solid-js';
import ToolHero from '../../components/ToolHero';
import CalcTool, { CalcField, type CalcRow, type CalcSection } from '../../components/CalcTool';
import { CalcModes } from '../../components/CalcExtras';
import { Preview } from '../previews/percentile-calculator';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { display, readNumbers } from '@core/maths/statistics';
import { percentile, percentileReport, type PercentileMethod } from '@core/maths/percentile';
import copy from '../../catalogue/percentile-calculator/copy';

/** Page load times in milliseconds, with one slow outlier, so the fences have something to catch. */
const EXAMPLE = '120, 135, 142, 150, 160, 175, 180, 210, 230, 250, 900';

const METHODS: ReadonlyArray<{ value: PercentileMethod; label: string }> = [
  { value: 'inclusive', label: 'Inclusive (Excel .INC)' },
  { value: 'exclusive', label: 'Exclusive (Excel .EXC)' },
];

const EXPLAIN: Record<PercentileMethod, string> = {
  inclusive:
    'Counts the smallest and largest values as P0 and P100. The default in Excel PERCENTILE and QUARTILE, Google Sheets, R and NumPy.',
  exclusive:
    'Leaves the extremes out, so a small list has no P1 or P99. Minitab and SPSS use it.',
};

/** How many outliers to list before saying "and N more". */
const OUTLIERS_SHOWN = 30;

/** Quartiles, IQR and Percentiles (English only; see src/catalogue). */
export default function Tool() {
  useSeo('percentile-calculator', copy);
  const [text, setText] = createSignal(EXAMPLE);
  const [method, setMethod] = createSignal<PercentileMethod>('inclusive');
  const [wanted, setWanted] = createSignal('');

  const none = 'Too few numbers for the exclusive method here. Add more numbers, or switch to inclusive.';
  const value = (v: number | null): Pick<CalcRow, 'value' | 'hint'> => (v === null ? { value: 'None', hint: none } : { value: display(v) });

  function compute(): CalcSection[] | null {
    if (text().trim() === '') return null;
    const values = readNumbers(text());
    const m = method();
    const r = percentileReport(values, m);
    const sections: CalcSection[] = [];

    if (wanted().trim() !== '') {
      const p = Number(wanted().trim().replace(/^p/i, '').replace(/%$/, ''));
      if (!Number.isFinite(p)) throw new Error(`"${wanted().trim()}" is not a percentile. Type a number from 0 to 100, such as 90.`);
      sections.push({ title: 'Your percentile', rows: [{ label: `P${display(p)}`, ...value(percentile(values, p, m)) }] });
    }

    sections.push({
      title: 'Five-number summary',
      rows: [
        { label: 'Minimum', value: display(r.min) },
        { label: 'Q1 (25th percentile)', ...value(r.q1) },
        { label: 'Median (50th percentile)', value: display(r.median) },
        { label: 'Q3 (75th percentile)', ...value(r.q3) },
        { label: 'Maximum', value: display(r.max) },
      ],
      note: `${r.count.toLocaleString('en')} ${r.count === 1 ? 'number' : 'numbers'}. Both methods give the same median.`,
    });

    const extra = r.outliers.length - OUTLIERS_SHOWN;
    sections.push({
      title: 'Spread and outliers',
      rows: [
        { label: 'Interquartile range (IQR)', ...value(r.iqr), ...(r.iqr === null ? {} : { hint: 'Q3 − Q1: the width of the middle half of the data.' }) },
        { label: 'Lower fence', ...value(r.lowerFence), ...(r.lowerFence === null ? {} : { hint: 'Q1 − 1.5 × IQR' }) },
        { label: 'Upper fence', ...value(r.upperFence), ...(r.upperFence === null ? {} : { hint: 'Q3 + 1.5 × IQR' }) },
        {
          label: r.outliers.length === 1 ? 'Outlier' : 'Outliers',
          value:
            r.iqr === null
              ? 'None'
              : r.outliers.length === 0
                ? 'None'
                : r.outliers.slice(0, OUTLIERS_SHOWN).map(display).join(', ') + (extra > 0 ? `, and ${extra.toLocaleString('en')} more` : ''),
          hint: r.iqr === null ? none : r.outliers.length === 0 ? 'Every value is inside the fences.' : 'Values outside the fences.',
        },
      ],
      note: 'The fences are Tukey\'s rule, the one a box plot\'s whiskers use. A value past them is worth a second look, not proof of a mistake.',
    });

    sections.push({
      title: 'Percentiles',
      rows: r.percentiles.map(({ p, value: v }) => ({ label: `P${p}`, ...value(v) })),
    });
    return sections;
  }

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="percentile-calculator" preview={Preview}>
        {copy.heroNote}
      </ToolHero>
      <CalcTool id="percentile" compute={compute} empty="Type or paste some numbers to see their quartiles and percentiles.">
        <div>
          <label class="mb-1 block text-sm font-medium" for="percentile-input">
            Numbers
          </label>
          <textarea
            id="percentile-input"
            value={text()}
            onInput={(e) => setText(e.currentTarget.value)}
            spellcheck={false}
            aria-describedby="percentile-input-hint"
            class="box-border h-32 w-full rounded border border-border bg-bg p-3 font-mono text-sm text-fg"
          />
          <p id="percentile-input-hint" class="mt-1 text-xs text-muted">
            Separate them with commas, spaces, semicolons or new lines. They do not need to be sorted.
          </p>
        </div>
        <div>
          <CalcModes label="Match the method of" value={method()} onChange={setMethod} options={METHODS} />
          <p class="mt-1 text-xs text-muted">{EXPLAIN[method()]}</p>
        </div>
        <CalcField
          id="percentile-wanted"
          label="Any other percentile (optional)"
          value={wanted()}
          onInput={setWanted}
          inputMode="decimal"
          placeholder="e.g. 37.5"
          hint="From 0 to 100. P10 to P99 are listed below either way."
        />
      </CalcTool>
      <ToolContent route="percentile-calculator" copy={copy} />
    </main>
  );
}
