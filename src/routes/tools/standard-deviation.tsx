import { createMemo, createSignal, Show } from 'solid-js';
import ToolHero from '../../components/ToolHero';
import CalcTool, { type CalcSection } from '../../components/CalcTool';
import { CalcTable } from '../../components/CalcExtras';
import { Preview } from '../previews/standard-deviation';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { deviationWorking, display, readNumbers, type Working } from '@core/maths/statistics';
import copy from '../../catalogue/standard-deviation/copy';

/** The textbook set: mean 5, population standard deviation exactly 2. */
const EXAMPLE = '2, 4, 4, 4, 5, 5, 7, 9';

/** Up to this many numbers the working lists every one; past it a table only gets in the way. */
const TABLE_ROWS = 50;

/** Standard Deviation Calculator (English only; see src/catalogue). */
export default function Tool() {
  useSeo('standard-deviation', copy);
  const [text, setText] = createSignal(EXAMPLE);

  const result = createMemo((): Working | Error | null => {
    if (text().trim() === '') return null;
    try {
      return deviationWorking(readNumbers(text()));
    } catch (err) {
      return err as Error;
    }
  });

  const ok = () => {
    const r = result();
    return r instanceof Error ? null : r;
  };

  function compute(): CalcSection[] | null {
    const w = result();
    if (w instanceof Error) throw w;
    if (!w) return null;
    const n = w.count;
    const ss = display(w.sumOfSquares);
    const sample: CalcSection = {
      title: 'Sample',
      rows:
        w.sampleSd === null || w.sampleVariance === null
          ? [{ label: 'Standard deviation (s)', value: 'None', hint: 'A sample needs at least two numbers: one value says nothing about spread.' }]
          : [
              { label: 'Standard deviation (s)', value: display(w.sampleSd), hint: `√(${ss} ÷ ${n - 1}). Excel STDEV.S.` },
              { label: 'Variance (s²)', value: display(w.sampleVariance), hint: `${ss} ÷ (${n} − 1). Excel VAR.S.` },
            ],
      note: 'Use this when the numbers are some of a larger group: a survey, a batch you tested, a few weeks of readings. It divides by n − 1, which corrects for a sample usually spreading less than the whole group.',
    };
    const population: CalcSection = {
      title: 'Population',
      rows: [
        { label: 'Standard deviation (σ)', value: display(w.populationSd), hint: `√(${ss} ÷ ${n}). Excel STDEV.P.` },
        { label: 'Variance (σ²)', value: display(w.populationVariance), hint: `${ss} ÷ ${n}. Excel VAR.P.` },
      ],
      note: 'Use this when the numbers are the whole group you care about: every student in the class, every sale this month.',
    };
    const working: CalcSection = {
      title: 'The working',
      rows: [
        { label: '1. Count (n)', value: n.toLocaleString('en') },
        { label: '2. Mean', value: `${display(w.sum)} ÷ ${n} = ${display(w.mean)}` },
        {
          label: '3. Sum of squares',
          value: ss,
          hint: 'Take the mean from each number, square the result, and add them all up.',
        },
        {
          label: '4. Variance',
          value: n > 1 ? `sample ${ss} ÷ ${n - 1}, population ${ss} ÷ ${n}` : `population ${ss} ÷ 1, no sample variance`,
        },
        { label: '5. Standard deviation', value: 'The square root of the variance.' },
      ],
      note: n <= TABLE_ROWS ? 'Each number, its distance from the mean and that distance squared are in the table below.' : `The table of each number is shown for up to ${TABLE_ROWS} numbers. The answers above use all ${n.toLocaleString('en')}.`,
    };
    return [sample, population, working];
  }

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="standard-deviation" preview={Preview}>
        {copy.heroNote}
      </ToolHero>
      <CalcTool id="sd" compute={compute} empty="Type or paste some numbers to work out their standard deviation.">
        <div>
          <label class="mb-1 block text-sm font-medium" for="sd-input">
            Numbers
          </label>
          <textarea
            id="sd-input"
            value={text()}
            onInput={(e) => setText(e.currentTarget.value)}
            spellcheck={false}
            aria-describedby="sd-input-hint"
            class="box-border h-32 w-full rounded border border-border bg-bg p-3 font-mono text-sm text-fg"
          />
          <p id="sd-input-hint" class="mt-1 text-xs text-muted">
            Separate them with commas, spaces, semicolons or new lines. A column pasted from a spreadsheet works.
          </p>
        </div>
      </CalcTool>
      <Show when={ok() && ok()!.count <= TABLE_ROWS ? ok() : null}>
        {(w) => (
          <CalcTable
            id="sd-table"
            caption={`Each number against the mean, ${display(w().mean)}`}
            headers={['x', 'x − mean', '(x − mean)²']}
            rows={[
              ...w().rows.map((r) => [display(r.x), display(r.deviation), display(r.square)]),
              ['Total', '', display(w().sumOfSquares)],
            ]}
          />
        )}
      </Show>
      <ToolContent route="standard-deviation" copy={copy} />
    </main>
  );
}
