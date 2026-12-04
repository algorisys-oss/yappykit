import { createSignal } from 'solid-js';
import ToolHero from '../../components/ToolHero';
import CalcTool, { type CalcSection } from '../../components/CalcTool';
import { Preview } from '../previews/average-calculator';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { summarize } from '@core/maths/average';
import { otherMeans } from '@core/maths/means';
import { display, readNumbers } from '@core/maths/statistics';
import copy from '../../catalogue/average-calculator/copy';

/** A week of daily step counts in thousands: the mean and median differ, and one value repeats. */
const EXAMPLE = '6, 8, 7, 12, 7, 5, 9';

/** Average Calculator (English only; see src/catalogue). */
export default function Tool() {
  useSeo('average-calculator', copy);
  const [text, setText] = createSignal(EXAMPLE);

  function compute(): CalcSection[] | null {
    if (text().trim() === '') return null;
    const values = readNumbers(text());
    const s = summarize(values);
    const m = otherMeans(values);
    const positiveOnly = 'Needs every number to be greater than 0.';
    return [
      {
        title: 'Average',
        rows: [
          { label: 'Mean (average)', value: display(s.mean), hint: `${display(s.sum)} ÷ ${s.count.toLocaleString('en')}: the sum divided by the count.` },
          { label: 'Median', value: display(s.median), hint: s.count % 2 === 0 ? 'The mean of the two middle values once sorted.' : 'The middle value once sorted.' },
          {
            label: s.modes.length > 1 ? 'Modes' : 'Mode',
            value: s.modes.length === 0 ? 'None' : s.modes.map(display).join(', '),
            hint: s.modes.length === 0 ? 'Every value appears equally often.' : 'The most common value.',
          },
        ],
      },
      {
        title: 'Count and sum',
        rows: [
          { label: 'Count', value: s.count.toLocaleString('en') },
          { label: 'Sum', value: display(s.sum) },
          { label: 'Smallest', value: display(s.min) },
          { label: 'Largest', value: display(s.max) },
          { label: 'Range', value: display(s.range) },
        ],
      },
      {
        title: 'Other averages',
        rows: [
          {
            label: 'Geometric mean',
            value: m.geometric === null ? 'None' : display(m.geometric),
            hint: m.geometric === null ? positiveOnly : 'For growth rates and ratios. Excel GEOMEAN.',
          },
          {
            label: 'Harmonic mean',
            value: m.harmonic === null ? 'None' : display(m.harmonic),
            hint: m.harmonic === null ? positiveOnly : 'For rates such as speeds over equal distances. Excel HARMEAN.',
          },
        ],
        note: 'Shown to 10 significant digits, with no thousands separators. For variance and standard deviation, use the Statistics Calculator.',
      },
    ];
  }

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="average-calculator" preview={Preview}>
        {copy.heroNote}
      </ToolHero>
      <CalcTool id="average" compute={compute} empty="Type or paste some numbers to see their average.">
        <div>
          <label class="mb-1 block text-sm font-medium" for="average-input">
            Numbers
          </label>
          <textarea
            id="average-input"
            value={text()}
            onInput={(e) => setText(e.currentTarget.value)}
            spellcheck={false}
            aria-describedby="average-input-hint"
            class="box-border h-32 w-full rounded border border-border bg-bg p-3 font-mono text-sm text-fg"
          />
          <p id="average-input-hint" class="mt-1 text-xs text-muted">
            Separate them with commas, spaces, semicolons or new lines. A column pasted from a spreadsheet works. 1,000 reads as one thousand.
          </p>
        </div>
      </CalcTool>
      <p class="mt-4 text-sm text-muted">
        Need the spread as well? The <a class="text-accent underline" href="/statistics-calculator">Statistics Calculator</a> adds variance and standard deviation.
      </p>
      <ToolContent route="average-calculator" copy={copy} />
    </main>
  );
}
